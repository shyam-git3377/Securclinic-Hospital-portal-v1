"""Shared helper functions used across controllers and views."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from fastapi import Header

from config.database import get_conn, sanitize_auth_user


def _extract_bearer(authorization: str | None) -> str | None:
    if authorization and authorization.startswith("Bearer "):
        token = authorization[7:].strip()
        return token or None
    return None


def get_optional_session_user(authorization: str | None = Header(default=None)) -> dict[str, Any] | None:
    token = _extract_bearer(authorization)
    if not token:
        return None
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT s.token, s.expires_at, u.*
                FROM sessions s
                JOIN auth_users u ON u.id = s.user_id
                WHERE s.token = %s
                """,
                (token,),
            )
            row = cur.fetchone()
            if not row:
                return None
            expires_at = datetime.fromisoformat(row["expires_at"])
            if expires_at < datetime.now(timezone.utc):
                cur.execute("DELETE FROM sessions WHERE token = %s", (token,))
                return None
            return sanitize_auth_user(row)


def _read_json_table(cur: Any, table: str, order_by: str = "created_at DESC, id ASC") -> list[dict[str, Any]]:
    cur.execute(f"SELECT data_json FROM {table} ORDER BY {order_by}")
    return [r["data_json"] for r in cur.fetchall()]


def _read_patient_records_map(cur: Any) -> dict[str, Any]:
    cur.execute("SELECT patient_id, data_json FROM patient_records")
    return {r["patient_id"]: r["data_json"] for r in cur.fetchall()}


def _read_hospital_info(cur: Any) -> dict[str, Any]:
    cur.execute("SELECT data_json FROM hospital_info WHERE id = 1")
    row = cur.fetchone()
    return dict(row["data_json"]) if row else {}


def _default_patient_record(patient: dict[str, Any]) -> dict[str, Any]:
    return {
        "overview": {
            "totalAppointments": 0,
            "doctorsVisited": 0,
            "totalVisits": 0,
            "lastVisit": "",
            "lastDoctor": "",
            "doctorsVisitedList": [],
            "recentAppointments": [],
            "quickSummary": [
                f"Patient {patient.get('name', 'New Patient')} registered.",
                f"Contact: {patient.get('phone') or '-'}",
                f"Address: {patient.get('address') or '-'}",
            ],
        },
        "treatments": [],
        "prescriptions": [],
        "medicalRecords": [],
        "billings": [],
    }


def _calculate_age_from_dob(dob: str | None) -> int | None:
    if not dob:
        return None
    raw = str(dob).strip()
    for fmt in ("%Y-%m-%d", "%d / %m / %Y", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            born = datetime.strptime(raw, fmt).date()
            today = datetime.now().date()
            age = today.year - born.year - ((today.month, today.day) < (born.month, born.day))
            return age if age >= 0 else None
        except ValueError:
            continue
    return None
