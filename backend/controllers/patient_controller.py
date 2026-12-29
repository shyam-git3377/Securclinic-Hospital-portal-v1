"""Patients & Patient Records controller (business logic)."""

from __future__ import annotations

import re
from datetime import datetime
from typing import Any

from fastapi import HTTPException, status
from psycopg2.extras import Json

from config.database import (
    get_conn,
    make_initials,
    next_sequential_id,
    next_yearly_patient_code,
    utc_now_iso,
)
from controllers.helpers import _calculate_age_from_dob, _default_patient_record, _read_json_table
from models.schemas import PatientCreate, PatientRecordCreate


def _extract_registration_year(raw: dict[str, Any]) -> int:
    explicit = raw.get("registrationYear")
    if explicit not in (None, ""):
        try:
            year_int = int(explicit)
            if 1900 <= year_int <= 2999:
                return year_int
        except (TypeError, ValueError):
            pass
    for key in ("registrationDate", "lastVisit"):
        val = raw.get(key)
        if val:
            m = re.search(r"\b(19|20)\d{2}\b", str(val))
            if m:
                return int(m.group(0))
    return datetime.now().year


def preview_next_patient_id(year: int | None = None):
    target_year = year if (year is not None and 1900 <= year <= 2999) else datetime.now().year
    with get_conn() as conn:
        with conn.cursor() as cur:
            patient_code, next_num = next_yearly_patient_code(cur, target_year)
    return {"year": target_year, "nextNumber": next_num, "patientId": patient_code}


def list_patients():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "patients", "created_at DESC, id ASC")


def create_patient(payload: PatientCreate):
    raw = payload.model_dump(exclude_none=False)
    now = utc_now_iso()
    reg_year = _extract_registration_year(raw)
    with get_conn() as conn:
        with conn.cursor() as cur:
            pid = next_sequential_id(cur, "patients", "P", 4)
            generated_code, _ = next_yearly_patient_code(cur, reg_year)
            manual_code = (raw.get("patientId") or "").strip()
            if manual_code:
                cur.execute(
                    "SELECT id FROM patients WHERE LOWER(patient_id) = LOWER(%s) OR LOWER(data_json->>'patientId') = LOWER(%s)",
                    (manual_code, manual_code),
                )
                if cur.fetchone():
                    raise HTTPException(
                        status_code=status.HTTP_409_CONFLICT,
                        detail=f"Patient ID '{manual_code}' already exists.",
                    )
                patient_code = manual_code
            else:
                patient_code = generated_code
            name = raw.get("fullName") or raw.get("name") or "New Patient"
            blood_val = raw.get("blood") or raw.get("bloodGroup") or "O+"
            raw_age = raw.get("age")
            if raw_age not in (None, "", 0, "0"):
                try:
                    age_val = int(raw_age)
                except (TypeError, ValueError):
                    age_val = _calculate_age_from_dob(raw.get("dob")) or 30
            else:
                calc_age = _calculate_age_from_dob(raw.get("dob"))
                age_val = calc_age if calc_age is not None else 30

            new_patient = {
                **raw,
                "id": pid,
                "patientId": patient_code,
                "name": name,
                "age": age_val,
                "gender": raw.get("gender") or "Male",
                "phone": raw.get("phone") or "",
                "email": raw.get("email") or "",
                "blood": blood_val,
                "bloodGroup": blood_val,
                "lastVisit": raw.get("lastVisit") or "",
                "doctor": raw.get("doctor") or "",
                "department": raw.get("department") or "",
                "condition": raw.get("condition") or raw.get("symptoms") or "General Checkup",
                "status": raw.get("status") or "Active",
                "initials": make_initials(name, "NP"),
            }
            record = _default_patient_record(new_patient)

            cur.execute(
                "INSERT INTO patients (id, patient_id, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s, %s)",
                (pid, patient_code, Json(new_patient), now, now),
            )
            cur.execute(
                """
                INSERT INTO patient_records (patient_id, data_json, updated_at)
                VALUES (%s, %s, %s)
                ON CONFLICT (patient_id) DO UPDATE
                SET data_json = EXCLUDED.data_json, updated_at = EXCLUDED.updated_at
                """,
                (pid, Json(record), now),
            )
    return {"patient": new_patient, "record": record}


def update_patient(patient_id: str, payload: dict[str, Any]):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT data_json FROM patients WHERE id = %s OR patient_id = %s",
                (patient_id, patient_id),
            )
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Patient not found")
            existing = dict(row["data_json"])
            updated = {**existing, **payload, "id": existing["id"]}
            if "dob" in payload and "age" not in payload:
                calc_age = _calculate_age_from_dob(payload.get("dob"))
                if calc_age is not None:
                    updated["age"] = calc_age
            cur.execute(
                "UPDATE patients SET data_json = %s, updated_at = %s WHERE id = %s",
                (Json(updated), utc_now_iso(), existing["id"]),
            )
    return updated


def delete_patient(patient_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM patients WHERE id = %s OR patient_id = %s", (patient_id, patient_id))
            cur.execute("DELETE FROM patient_records WHERE patient_id = %s", (patient_id,))
    return {"success": True}


def get_patient_record(patient_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM patient_records WHERE patient_id = %s", (patient_id,))
            row = cur.fetchone()
            if not row:
                return {"overview": {}, "treatments": [], "prescriptions": [], "medicalRecords": [], "billings": []}
            return row["data_json"]


def add_patient_record(patient_id: str, payload: PatientRecordCreate):
    key_map = {
        "Treatment": "treatments",
        "Prescriptions": "prescriptions",
        "Medical Records": "medicalRecords",
        "Billings": "billings",
    }
    key = key_map[payload.recordType]
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM patient_records WHERE patient_id = %s", (patient_id,))
            row = cur.fetchone()
            current = (
                dict(row["data_json"])
                if row
                else {"overview": {}, "treatments": [], "prescriptions": [], "medicalRecords": [], "billings": []}
            )
            current[key] = [payload.recordData, *(current.get(key) or [])]
            cur.execute(
                """
                INSERT INTO patient_records (patient_id, data_json, updated_at)
                VALUES (%s, %s, %s)
                ON CONFLICT (patient_id) DO UPDATE
                SET data_json = EXCLUDED.data_json, updated_at = EXCLUDED.updated_at
                """,
                (patient_id, Json(current), utc_now_iso()),
            )
    return {"patientId": patient_id, "record": current}
