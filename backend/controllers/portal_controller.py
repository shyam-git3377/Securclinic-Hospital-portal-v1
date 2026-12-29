"""Portal bootstrap & dashboard controller (business logic)."""

from __future__ import annotations

from typing import Any

from config.database import get_conn, sanitize_auth_user
from controllers.helpers import _read_hospital_info, _read_json_table, _read_patient_records_map


def bootstrap(session_user: dict[str, Any] | None):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT * FROM auth_users ORDER BY created_at ASC LIMIT 1")
            default_auth = sanitize_auth_user(cur.fetchone())
            return {
                "currentUser": session_user or default_auth,
                "authenticated": bool(session_user),
                "patients": _read_json_table(cur, "patients", "created_at DESC, id ASC"),
                "doctors": _read_json_table(cur, "doctors", "created_at DESC, id ASC"),
                "departments": _read_json_table(cur, "departments", "created_at DESC, id ASC"),
                "appointments": _read_json_table(cur, "appointments", "created_at DESC, id ASC"),
                "users": _read_json_table(cur, "users", "created_at DESC, id ASC"),
                "hospitalInfo": _read_hospital_info(cur),
                "backupHistory": _read_json_table(cur, "backups", "created_at DESC, id ASC"),
                "patientRecords": _read_patient_records_map(cur),
                "aiCalls": _read_json_table(cur, "ai_calls", "created_at ASC, id ASC"),
            }


def dashboard_summary():
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) AS c FROM patients")
            total_patients = int(cur.fetchone()["c"])
            cur.execute("SELECT COUNT(*) AS c FROM doctors")
            total_doctors = int(cur.fetchone()["c"])
            cur.execute("SELECT COUNT(*) AS c FROM departments")
            total_departments = int(cur.fetchone()["c"])
            cur.execute("SELECT COUNT(*) AS c FROM appointments")
            total_appointments = int(cur.fetchone()["c"])
            cur.execute("SELECT COUNT(*) AS c FROM ai_calls")
            total_ai_calls = int(cur.fetchone()["c"])
            appointments = _read_json_table(cur, "appointments", "id ASC")

    return {
        "totalPatients": total_patients,
        "totalDoctors": total_doctors,
        "totalDepartments": total_departments,
        "totalAppointments": total_appointments,
        "totalAiCalls": total_ai_calls,
        "appointmentBreakdown": {
            "completed": sum(1 for a in appointments if a.get("status") == "Completed"),
            "confirmed": sum(1 for a in appointments if a.get("status") == "Confirmed"),
            "pending": sum(1 for a in appointments if a.get("status") == "Pending"),
            "cancelled": sum(1 for a in appointments if a.get("status") == "Cancelled"),
        },
    }
