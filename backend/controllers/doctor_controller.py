"""Doctors & Departments controller (business logic)."""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException
from psycopg2.extras import Json

from config.database import get_conn, make_initials, next_sequential_id, utc_now_iso
from controllers.helpers import _read_json_table
from models.schemas import DepartmentCreate, DoctorCreate


def list_doctors():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "doctors", "created_at DESC, id ASC")


def create_doctor(payload: DoctorCreate):
    doc_data = payload.model_dump()
    now = utc_now_iso()
    exp = doc_data.get("experience")
    exp_str = exp if (exp and "Year" in str(exp)) else (f"{exp} Years" if exp else "8+ Years")

    with get_conn() as conn:
        with conn.cursor() as cur:
            doc_id = next_sequential_id(cur, "doctors", "D", 3)
            name = doc_data.get("name") or "Dr. New Doctor"
            new_doc = {
                **doc_data,
                "id": doc_id,
                "name": name,
                "initials": make_initials(name, "ND"),
                "specialty": doc_data.get("specialty") or doc_data.get("department") or "Cardiology",
                "title": doc_data.get("title") or doc_data.get("about") or "Consultant Specialist",
                "experience": exp_str,
                "schedule": doc_data.get("schedule")
                or {
                    "Mon": ["09:00 AM - 01:00 PM"],
                    "Tue": ["09:00 AM - 01:00 PM"],
                    "Wed": ["09:00 AM - 01:00 PM"],
                    "Thu": ["09:00 AM - 01:00 PM"],
                    "Fri": ["09:00 AM - 01:00 PM"],
                    "Sat": ["10:00 AM - 01:00 PM"],
                    "Sun": None,
                },
            }
            cur.execute(
                "INSERT INTO doctors (id, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s)",
                (doc_id, Json(new_doc), now, now),
            )
    return new_doc


def update_doctor(doctor_id: str, payload: dict[str, Any]):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM doctors WHERE id = %s", (doctor_id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Doctor not found")
            existing = dict(row["data_json"])
            updated = {**existing, **payload, "id": doctor_id}
            if "name" in payload:
                updated["initials"] = make_initials(updated["name"], existing.get("initials", "DR"))
            cur.execute(
                "UPDATE doctors SET data_json = %s, updated_at = %s WHERE id = %s",
                (Json(updated), utc_now_iso(), doctor_id),
            )
    return updated


def update_doctor_schedule(doctor_id: str, payload: dict[str, Any]):
    schedule = payload.get("schedule", payload)
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM doctors WHERE id = %s", (doctor_id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Doctor not found")
            existing = dict(row["data_json"])
            updated = {**existing, "schedule": schedule}
            cur.execute(
                "UPDATE doctors SET data_json = %s, updated_at = %s WHERE id = %s",
                (Json(updated), utc_now_iso(), doctor_id),
            )
    return updated


def delete_doctor(doctor_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM doctors WHERE id = %s", (doctor_id,))
    return {"success": True}


def list_departments():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "departments", "created_at DESC, id ASC")


def create_department(payload: DepartmentCreate):
    now = utc_now_iso()
    with get_conn() as conn:
        with conn.cursor() as cur:
            dep_id = next_sequential_id(cur, "departments", "DEP", 3)
            cur.execute("SELECT COUNT(*) AS c FROM departments")
            count = int(cur.fetchone()["c"])
            new_dep = {**payload.model_dump(), "id": dep_id, "order": count + 1}
            cur.execute(
                "INSERT INTO departments (id, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s)",
                (dep_id, Json(new_dep), now, now),
            )
    return new_dep


def update_department(dept_id: str, payload: dict[str, Any]):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM departments WHERE id = %s", (dept_id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="Department not found")
            updated = {**dict(row["data_json"]), **payload, "id": dept_id}
            cur.execute(
                "UPDATE departments SET data_json = %s, updated_at = %s WHERE id = %s",
                (Json(updated), utc_now_iso(), dept_id),
            )
    return updated


def delete_department(dept_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM departments WHERE id = %s", (dept_id,))
    return {"success": True}
