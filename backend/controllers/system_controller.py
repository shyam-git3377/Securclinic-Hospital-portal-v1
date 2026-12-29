"""Hospital Settings & Backups controller (business logic)."""

from __future__ import annotations

import json
from datetime import datetime
from typing import Any

from psycopg2.extras import Json

from config.database import DATA_DIR, get_conn, next_sequential_id, utc_now_iso
from controllers.helpers import _read_hospital_info, _read_json_table, _read_patient_records_map
from models.schemas import BackupCreate


def get_hospital():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_hospital_info(cur)


def update_hospital(payload: dict[str, Any]):
    with get_conn() as conn:
        with conn.cursor() as cur:
            updated = {**_read_hospital_info(cur), **payload}
            cur.execute(
                "UPDATE hospital_info SET data_json = %s, updated_at = %s WHERE id = 1",
                (Json(updated), utc_now_iso()),
            )
    return updated


def list_backups():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "backups", "created_at DESC, id ASC")


def create_backup(payload: BackupCreate):
    now = datetime.now()
    stamp = now.strftime("%Y%m%d_%H%M%S")
    with get_conn() as conn:
        with conn.cursor() as cur:
            bak_id = next_sequential_id(cur, "backups", "BAK", 3)
            backup_dir = DATA_DIR / "backups"
            backup_dir.mkdir(parents=True, exist_ok=True)
            backup_file = backup_dir / f"{bak_id}_{stamp}.json"

            snapshot = {
                "created_at": utc_now_iso(),
                "patients": _read_json_table(cur, "patients", "id ASC"),
                "patient_records": _read_patient_records_map(cur),
                "doctors": _read_json_table(cur, "doctors", "id ASC"),
                "departments": _read_json_table(cur, "departments", "id ASC"),
                "appointments": _read_json_table(cur, "appointments", "id ASC"),
                "users": _read_json_table(cur, "users", "id ASC"),
                "ai_calls": _read_json_table(cur, "ai_calls", "id ASC"),
                "hospital_info": _read_hospital_info(cur),
            }
            content = json.dumps(snapshot, indent=2)
            backup_file.write_text(content, encoding="utf-8")
            size_bytes = backup_file.stat().st_size
            size_label = (
                f"{size_bytes / (1024 * 1024):.2f} MB"
                if size_bytes >= 1024 * 1024
                else f"{max(1, round(size_bytes / 1024))} KB"
            )

            entry = {
                "id": bak_id,
                "name": f"{payload.type}_Backup_{stamp}",
                "date": now.strftime("%d %b %Y, %I:%M %p"),
                "size": size_label,
                "type": payload.type,
                "status": "Success",
            }
            cur.execute(
                "INSERT INTO backups (id, data_json, created_at) VALUES (%s, %s, %s)",
                (bak_id, Json(entry), utc_now_iso()),
            )
    return entry
