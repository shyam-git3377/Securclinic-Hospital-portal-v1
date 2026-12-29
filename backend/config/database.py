"""PostgreSQL database layer (psycopg2), password hashing, sessions, and auto-seeding."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import re
import secrets
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Generator

import psycopg2
from dotenv import load_dotenv
from psycopg2.extras import Json, RealDictCursor

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
SEED_FILE = BASE_DIR / "seed_data.json"

load_dotenv(BASE_DIR / ".env")


def get_database_url() -> str:
    url = os.getenv("DATABASE_URL")
    if not url:
        raise RuntimeError(
            "DATABASE_URL is not set. Create backend/.env with DATABASE_URL=postgresql://..."
        )
    return url


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def hash_password(password: str) -> str:
    salt = secrets.token_hex(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=bytes.fromhex(salt),
        n=16384,
        r=8,
        p=1,
        dklen=64,
    ).hex()
    return f"{salt}:{derived}"


def verify_password(password: str, stored_hash: str) -> bool:
    if not password or not stored_hash or ":" not in stored_hash:
        return False
    salt, expected_hex = stored_hash.split(":", 1)
    try:
        derived = hashlib.scrypt(
            password.encode("utf-8"),
            salt=bytes.fromhex(salt),
            n=16384,
            r=8,
            p=1,
            dklen=64,
        )
        expected = bytes.fromhex(expected_hex)
    except ValueError:
        return False
    return len(derived) == len(expected) and hmac.compare_digest(derived, expected)


def create_session_token() -> str:
    return secrets.token_hex(32)


def make_initials(name: str, fallback: str = "SC") -> str:
    clean = str(name or "").strip()
    if clean.lower().startswith("dr."):
        clean = clean[3:].strip()
    parts = [p for p in clean.split() if p]
    if not parts:
        return fallback
    return "".join(p[0] for p in parts)[:2].upper()


@contextmanager
def get_conn() -> Generator[psycopg2.extensions.connection, None, None]:
    conn = psycopg2.connect(get_database_url(), cursor_factory=RealDictCursor)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _table_count(cur: Any, table: str) -> int:
    cur.execute(f"SELECT COUNT(*) AS count FROM {table}")
    row = cur.fetchone()
    return int(row["count"]) if row else 0


def init_db() -> None:
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                CREATE TABLE IF NOT EXISTS auth_users (
                    id TEXT PRIMARY KEY,
                    admin_id TEXT UNIQUE NOT NULL,
                    email TEXT UNIQUE NOT NULL,
                    name TEXT NOT NULL,
                    role TEXT NOT NULL DEFAULT 'Admin',
                    department TEXT DEFAULT 'Administration',
                    phone TEXT DEFAULT '',
                    employee_id TEXT DEFAULT '',
                    initials TEXT DEFAULT 'AD',
                    hospital_id TEXT DEFAULT 'HOSP-2022-MH-001',
                    hospital_name TEXT DEFAULT 'SecurClinic Hospital',
                    hospital_type TEXT DEFAULT 'Multi-Specialty',
                    status TEXT DEFAULT 'Active',
                    password_hash TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
                    created_at TEXT NOT NULL,
                    expires_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS password_resets (
                    id SERIAL PRIMARY KEY,
                    identifier TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS patients (
                    id TEXT PRIMARY KEY,
                    patient_id TEXT UNIQUE,
                    data_json JSONB NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS patient_records (
                    patient_id TEXT PRIMARY KEY,
                    data_json JSONB NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS doctors (
                    id TEXT PRIMARY KEY,
                    data_json JSONB NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS departments (
                    id TEXT PRIMARY KEY,
                    data_json JSONB NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS appointments (
                    id TEXT PRIMARY KEY,
                    patient_id TEXT,
                    date TEXT,
                    status TEXT,
                    data_json JSONB NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT,
                    status TEXT,
                    data_json JSONB NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS ai_calls (
                    id TEXT PRIMARY KEY,
                    data_json JSONB NOT NULL,
                    created_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS hospital_info (
                    id INTEGER PRIMARY KEY CHECK (id = 1),
                    data_json JSONB NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS backups (
                    id TEXT PRIMARY KEY,
                    data_json JSONB NOT NULL,
                    created_at TEXT NOT NULL
                );
                """
            )
            _seed_if_empty(cur)
            _ensure_patient_records(cur)


def _seed_if_empty(cur: Any) -> None:
    if not SEED_FILE.exists():
        return

    seed: dict[str, Any] = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    now = utc_now_iso()
    current_user = seed.get("currentUser", {})
    hospital_info = seed.get("hospitalInfo", {})

    if _table_count(cur, "auth_users") == 0 and current_user:
        cur.execute(
            """
            INSERT INTO auth_users (
                id, admin_id, email, name, role, department, phone, employee_id,
                initials, hospital_id, hospital_name, hospital_type, status, password_hash, created_at
            ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                current_user.get("id", "u001"),
                "Rahul Admin",
                current_user.get("email", "rahul.sharma@securclinic.com"),
                current_user.get("name", "Rahul Sharma"),
                current_user.get("role", "Admin"),
                current_user.get("department", "Administration"),
                current_user.get("phone", ""),
                current_user.get("employeeId", "EMP001"),
                current_user.get("initials", "RS"),
                hospital_info.get("id", "HOSP-2022-MH-001"),
                hospital_info.get("name", "SecurClinic Hospital"),
                hospital_info.get("type", "Multi-Specialty"),
                current_user.get("status", "Active"),
                hash_password("password123"),
                now,
            ),
        )

    if _table_count(cur, "patients") == 0:
        for p in seed.get("patients", []):
            cur.execute(
                "INSERT INTO patients (id, patient_id, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s, %s)",
                (p["id"], p.get("patientId", p["id"]), Json(p), now, now),
            )

    if _table_count(cur, "patient_records") == 0:
        for pid, rec in seed.get("patientRecords", {}).items():
            cur.execute(
                "INSERT INTO patient_records (patient_id, data_json, updated_at) VALUES (%s, %s, %s)",
                (pid, Json(rec), now),
            )

    if _table_count(cur, "doctors") == 0:
        for d in seed.get("doctors", []):
            cur.execute(
                "INSERT INTO doctors (id, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s)",
                (d["id"], Json(d), now, now),
            )

    if _table_count(cur, "departments") == 0:
        for dep in seed.get("departments", []):
            cur.execute(
                "INSERT INTO departments (id, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s)",
                (dep["id"], Json(dep), now, now),
            )

    if _table_count(cur, "appointments") == 0:
        for a in seed.get("appointments", []):
            cur.execute(
                "INSERT INTO appointments (id, patient_id, date, status, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s, %s, %s, %s)",
                (
                    a["id"],
                    a.get("patientId"),
                    a.get("date"),
                    a.get("status", "Confirmed"),
                    Json(a),
                    now,
                    now,
                ),
            )

    if _table_count(cur, "users") == 0:
        for u in seed.get("users", []):
            cur.execute(
                "INSERT INTO users (id, email, status, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s, %s, %s)",
                (u["id"], u.get("email"), u.get("status", "Active"), Json(u), now, now),
            )

    if _table_count(cur, "ai_calls") == 0:
        for c in seed.get("aiCalls", []):
            cur.execute(
                "INSERT INTO ai_calls (id, data_json, created_at) VALUES (%s, %s, %s)",
                (c["id"], Json(c), now),
            )

    if _table_count(cur, "hospital_info") == 0 and hospital_info:
        cur.execute(
            "INSERT INTO hospital_info (id, data_json, updated_at) VALUES (1, %s, %s)",
            (Json(hospital_info), now),
        )

    if _table_count(cur, "backups") == 0:
        for b in seed.get("backupHistory", []):
            cur.execute(
                "INSERT INTO backups (id, data_json, created_at) VALUES (%s, %s, %s)",
                (b["id"], Json(b), now),
            )


def _ensure_patient_records(cur: Any) -> None:
    """Create a clean baseline record for any patient missing one (never overwrites existing records)."""
    now = utc_now_iso()
    cur.execute("SELECT id, data_json FROM patients")
    for row in cur.fetchall():
        pid = row["id"]
        p = row["data_json"] or {}
        visit_date = p.get("lastVisit") or now[:10]
        doctor = p.get("doctor") or ""
        department = p.get("department") or ""
        default_rec = {
            "overview": {
                "totalAppointments": 0,
                "doctorsVisited": 0,
                "totalVisits": 0,
                "lastVisit": "",
                "lastDoctor": "",
                "doctorsVisitedList": [],
                "recentAppointments": [],
                "quickSummary": [
                    f"Patient {p.get('name', pid)} registered.",
                    f"Condition: {p.get('condition') or '-'}",
                    f"Contact: {p.get('phone') or '-'}",
                    f"Address: {p.get('address') or '-'}",
                ],
            },
            "treatments": [],
            "prescriptions": [],
            "medicalRecords": [],
            "billings": [],
        }
        cur.execute(
            """
            INSERT INTO patient_records (patient_id, data_json, updated_at)
            VALUES (%s, %s, %s)
            ON CONFLICT (patient_id) DO NOTHING
            """,
            (pid, Json(default_rec), now),
        )


def sanitize_auth_user(row: dict[str, Any] | None) -> dict[str, Any] | None:
    if row is None:
        return None
    return {
        "id": row["id"],
        "adminId": row["admin_id"],
        "name": row["name"],
        "email": row["email"],
        "role": row["role"],
        "department": row["department"],
        "phone": row["phone"],
        "employeeId": row["employee_id"],
        "initials": row["initials"],
        "hospitalId": row["hospital_id"],
        "hospitalName": row["hospital_name"],
        "hospitalType": row["hospital_type"],
        "status": row["status"],
        "joiningDate": (row["created_at"] or "2022-01-15")[:10],
    }


def create_session(cur: Any, user_id: str) -> str:
    token = create_session_token()
    now = datetime.now(timezone.utc)
    expires = now + timedelta(days=7)
    cur.execute(
        "INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (%s, %s, %s, %s)",
        (token, user_id, now.isoformat(), expires.isoformat()),
    )
    return token


def next_sequential_id(cur: Any, table: str, prefix: str, min_pad: int = 3) -> str:
    cur.execute(f"SELECT id FROM {table}")
    max_num = 0
    for row in cur.fetchall():
        raw = str(row["id"])
        digits = ""
        for ch in reversed(raw):
            if ch.isdigit():
                digits = ch + digits
            else:
                break
        if digits:
            max_num = max(max_num, int(digits))
    return f"{prefix}{str(max_num + 1).zfill(min_pad)}"


def next_yearly_patient_code(
    cur: Any, year: int | None = None, min_pad: int = 3
) -> tuple[str, int]:
    """Generate sequential yearly patient code: PT{YYYY}-{NNN} (resets to 001 each year)."""
    target_year = int(year) if year is not None else datetime.now().year
    pattern = re.compile(rf"^PT{target_year}-(\d+)$", re.IGNORECASE)
    cur.execute("SELECT patient_id, data_json->>'patientId' AS json_patient_id FROM patients")
    max_num = 0
    for row in cur.fetchall():
        for candidate in (row.get("patient_id"), row.get("json_patient_id")):
            if not candidate:
                continue
            match = pattern.match(str(candidate).strip())
            if match:
                max_num = max(max_num, int(match.group(1)))
    next_num = max_num + 1
    return f"PT{target_year}-{str(next_num).zfill(min_pad)}", next_num
