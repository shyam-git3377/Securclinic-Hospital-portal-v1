"""Appointments controller (business logic)."""

from __future__ import annotations

from datetime import datetime

from fastapi import HTTPException
from psycopg2.extras import Json

from config.database import get_conn, make_initials, next_sequential_id, utc_now_iso
from controllers.helpers import _read_json_table
from models.schemas import AppointmentCreate, AppointmentStatusUpdate


def list_appointments():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "appointments", "created_at DESC, id ASC")


def _normalize_date_iso(raw_date: str | None, fallback: str) -> str:
    if not raw_date:
        return fallback
    val = str(raw_date).strip()
    for fmt in ("%Y-%m-%d", "%d %B %Y", "%d %b %Y", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            return datetime.strptime(val, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return val


def create_appointment(payload: AppointmentCreate):
    data = payload.model_dump()
    now = utc_now_iso()
    with get_conn() as conn:
        with conn.cursor() as cur:
            apt_id = next_sequential_id(cur, "appointments", "APT", 3)
            apt_date = _normalize_date_iso(data.get("date"), now[:10])
            patient_id = data.get("patientId") or "P0011"
            patient_name = data.get("patient") or "New Patient"
            new_apt = {
                **data,
                "id": apt_id,
                "patient": patient_name,
                "patientId": patient_id,
                "date": apt_date,
                "initials": make_initials(patient_name, "NP"),
            }
            cur.execute(
                "INSERT INTO appointments (id, patient_id, date, status, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s, %s, %s, %s)",
                (apt_id, patient_id, apt_date, new_apt["status"], Json(new_apt), now, now),
            )

            cur.execute("SELECT data_json FROM patient_records WHERE patient_id = %s", (patient_id,))
            rec_row = cur.fetchone()
            current_p = (
                dict(rec_row["data_json"])
                if rec_row
                else {
                    "overview": {"totalAppointments": 0, "doctorsVisited": 1, "totalVisits": 0, "recentAppointments": []},
                    "treatments": [],
                    "prescriptions": [],
                    "medicalRecords": [],
                    "billings": [],
                }
            )
            try:
                short_date = datetime.strptime(str(apt_date)[:10], "%Y-%m-%d").strftime("%b %d").upper()
            except ValueError:
                short_date = str(apt_date)[:6].upper()

            overview = dict(current_p.get("overview") or {})
            overview["totalAppointments"] = int(overview.get("totalAppointments") or 0) + 1
            overview["lastVisit"] = apt_date
            overview["recentAppointments"] = [
                {
                    "id": apt_id,
                    "date": short_date,
                    "fullDate": f"{apt_date}, {new_apt['time']}",
                    "doctor": new_apt["doctor"],
                    "department": new_apt["department"],
                    "status": new_apt["status"],
                },
                *(overview.get("recentAppointments") or []),
            ]
            current_p["overview"] = overview
            cur.execute(
                """
                INSERT INTO patient_records (patient_id, data_json, updated_at)
                VALUES (%s, %s, %s)
                ON CONFLICT (patient_id) DO UPDATE
                SET data_json = EXCLUDED.data_json, updated_at = EXCLUDED.updated_at
                """,
                (patient_id, Json(current_p), now),
            )

    return {"appointment": new_apt, "patientRecord": current_p}


def update_appointment_status(apt_id: str, payload: AppointmentStatusUpdate):
    now = utc_now_iso()
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM appointments WHERE id = %s", (apt_id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Appointment not found")
            existing = dict(row["data_json"])
            updated = {**existing, "status": payload.status}
            cur.execute(
                "UPDATE appointments SET status = %s, data_json = %s, updated_at = %s WHERE id = %s",
                (payload.status, Json(updated), now, apt_id),
            )

            # Keep patient_records overview recentAppointments status in sync
            pid = existing.get("patientId")
            if pid:
                cur.execute("SELECT data_json FROM patient_records WHERE patient_id = %s", (pid,))
                rec_row = cur.fetchone()
                if rec_row:
                    rec = dict(rec_row["data_json"])
                    overview = dict(rec.get("overview") or {})
                    recent = list(overview.get("recentAppointments") or [])
                    target_full = f"{existing.get('date')}, {existing.get('time')}"
                    changed = False
                    for item in recent:
                        if item.get("id") == apt_id or (
                            not item.get("id")
                            and item.get("fullDate") == target_full
                            and item.get("doctor") == existing.get("doctor")
                        ):
                            item["status"] = payload.status
                            changed = True
                            break
                    if changed:
                        overview["recentAppointments"] = recent
                        rec["overview"] = overview
                        cur.execute(
                            "UPDATE patient_records SET data_json = %s, updated_at = %s WHERE patient_id = %s",
                            (Json(rec), now, pid),
                        )
    return updated


def delete_appointment(apt_id: str):
    now = utc_now_iso()
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM appointments WHERE id = %s", (apt_id,))
            row = cur.fetchone()
            cur.execute("DELETE FROM appointments WHERE id = %s", (apt_id,))

            # Also remove the deleted appointment from patient_records overview
            if row:
                apt = dict(row["data_json"])
                pid = apt.get("patientId")
                if pid:
                    cur.execute("SELECT data_json FROM patient_records WHERE patient_id = %s", (pid,))
                    rec_row = cur.fetchone()
                    if rec_row:
                        rec = dict(rec_row["data_json"])
                        overview = dict(rec.get("overview") or {})
                        recent = list(overview.get("recentAppointments") or [])
                        target_full = f"{apt.get('date')}, {apt.get('time')}"
                        remove_idx = next(
                            (
                                idx
                                for idx, item in enumerate(recent)
                                if item.get("id") == apt_id
                                or (
                                    not item.get("id")
                                    and item.get("fullDate") == target_full
                                    and item.get("doctor") == apt.get("doctor")
                                )
                            ),
                            None,
                        )
                        if remove_idx is not None:
                            recent.pop(remove_idx)
                            overview["recentAppointments"] = recent
                            overview["totalAppointments"] = max(0, int(overview.get("totalAppointments") or 0) - 1)
                            rec["overview"] = overview
                            cur.execute(
                                "UPDATE patient_records SET data_json = %s, updated_at = %s WHERE patient_id = %s",
                                (Json(rec), now, pid),
                            )
    return {"success": True}
