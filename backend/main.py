"""SecurClinic Hospital Portal — Python FastAPI Backend (PostgreSQL)."""

from __future__ import annotations

import json
import os
import random
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Any

from fastapi import Depends, FastAPI, Header, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from psycopg2.extras import Json

from database import (
    DATA_DIR,
    create_session,
    get_conn,
    hash_password,
    init_db,
    make_initials,
    next_sequential_id,
    sanitize_auth_user,
    utc_now_iso,
    verify_password,
)
from schemas import (
    AppointmentCreate,
    AppointmentStatusUpdate,
    BackupCreate,
    DepartmentCreate,
    DoctorCreate,
    ForgotPasswordRequest,
    LoginRequest,
    PasswordUpdate,
    PatientCreate,
    PatientRecordCreate,
    RegisterHospitalRequest,
    UserCreate,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="SecurClinic Hospital Portal API",
    version="2.0.0",
    description="Python FastAPI + PostgreSQL backend tailored to the SecurClinic React frontend.",
    lifespan=lifespan,
)

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN")
allowed_origins = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173"]
if FRONTEND_ORIGIN and FRONTEND_ORIGIN not in allowed_origins:
    allowed_origins.append(FRONTEND_ORIGIN)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": str(exc.detail)})


# ---------- Helpers ----------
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
    visit_date = patient.get("lastVisit") or datetime.now().strftime("%d %b %Y")
    return {
        "overview": {
            "totalAppointments": 1,
            "doctorsVisited": 1,
            "totalVisits": 1,
            "lastVisit": visit_date,
            "doctorsVisitedList": [
                {
                    "id": "D001",
                    "name": patient.get("doctor", "Dr. Arjun Patel"),
                    "department": patient.get("department", "Cardiology"),
                    "date": visit_date,
                    "label": "Initial Visit",
                }
            ],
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


# ---------- Health ----------
@app.get("/api/health", tags=["Health"])
def health_check():
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT 1 AS ok, current_database() AS db_name")
            row = cur.fetchone()
    return {
        "status": "ok",
        "service": "securclinic-hospital-portal-fastapi",
        "database": "postgresql",
        "db_name": row["db_name"],
        "db_connected": row["ok"] == 1,
        "timestamp": utc_now_iso(),
    }


# ---------- Auth ----------
@app.post("/api/auth/login", tags=["Auth"])
def login(payload: LoginRequest):
    identifier = payload.adminId.strip()
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                """
                SELECT * FROM auth_users
                WHERE lower(admin_id) = lower(%s)
                   OR lower(email) = lower(%s)
                   OR lower(name) = lower(%s)
                   OR lower(hospital_id) = lower(%s)
                LIMIT 1
                """,
                (identifier, identifier, identifier, identifier),
            )
            row = cur.fetchone()

            if not row or not verify_password(payload.password, row["password_hash"]):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid credentials. Please check your ID and password.",
                )

            token = create_session(cur, row["id"])
            user = sanitize_auth_user(row)

            cur.execute(
                "SELECT id, data_json FROM users WHERE lower(email) = lower(%s) LIMIT 1",
                (row["email"],),
            )
            existing = cur.fetchone()
            if existing:
                parsed = dict(existing["data_json"])
                parsed["lastLogin"] = datetime.now().strftime("%d %b %Y, %I:%M %p")
                cur.execute(
                    "UPDATE users SET data_json = %s, updated_at = %s WHERE id = %s",
                    (Json(parsed), utc_now_iso(), existing["id"]),
                )

    return {"token": token, "user": user}


@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED, tags=["Auth"])
def register_hospital(payload: RegisterHospitalRequest):
    clean_email = payload.email.strip().lower()
    clean_hospital_id = payload.hospitalId.strip()
    now = utc_now_iso()

    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id FROM auth_users WHERE lower(email) = %s OR lower(hospital_id) = lower(%s) LIMIT 1",
                (clean_email, clean_hospital_id),
            )
            if cur.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="An account with this email or hospital ID already exists.",
                )

            user_id = next_sequential_id(cur, "users", "U", 3)
            auth_id = f"auth-{int(datetime.now().timestamp() * 1000)}"
            initials = make_initials(payload.adminName, "AD")

            cur.execute(
                """
                INSERT INTO auth_users (
                    id, admin_id, email, name, role, department, phone, employee_id,
                    initials, hospital_id, hospital_name, hospital_type, status, password_hash, created_at
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    auth_id,
                    payload.adminName.strip(),
                    clean_email,
                    payload.adminName.strip(),
                    "Super Admin",
                    "Administration",
                    payload.mobile.strip(),
                    f"EMP{random.randint(100, 999)}",
                    initials,
                    clean_hospital_id,
                    payload.hospitalName.strip(),
                    payload.hospitalType.strip(),
                    "Active",
                    hash_password(payload.password),
                    now,
                ),
            )

            staff_user = {
                "id": user_id,
                "name": payload.adminName.strip(),
                "email": clean_email,
                "role": "Super Admin",
                "status": "Active",
                "lastLogin": "Just now",
                "phone": payload.mobile.strip(),
                "department": "Administration",
                "employeeId": f"EMP{user_id[1:]}",
                "initials": initials,
                "joiningDate": now[:10],
            }
            cur.execute(
                "INSERT INTO users (id, email, status, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s, %s, %s)",
                (user_id, clean_email, "Active", Json(staff_user), now, now),
            )

            info = _read_hospital_info(cur)
            updated_hospital = {
                **info,
                "name": payload.hospitalName.strip(),
                "id": clean_hospital_id,
                "type": payload.hospitalType.strip(),
                "phone": payload.mobile.strip(),
                "email": clean_email,
                "country": payload.country or info.get("country", "India"),
                "state": payload.state or info.get("state", ""),
                "city": payload.city or info.get("city", ""),
                "address2": payload.area or info.get("address2", ""),
            }
            cur.execute(
                "UPDATE hospital_info SET data_json = %s, updated_at = %s WHERE id = 1",
                (Json(updated_hospital), now),
            )

            token = create_session(cur, auth_id)
            cur.execute("SELECT * FROM auth_users WHERE id = %s", (auth_id,))
            created_row = cur.fetchone()
            return {
                "token": token,
                "user": sanitize_auth_user(created_row),
                "hospitalInfo": updated_hospital,
            }


@app.post("/api/auth/logout", tags=["Auth"])
def logout(authorization: str | None = Header(default=None)):
    token = _extract_bearer(authorization)
    if token:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute("DELETE FROM sessions WHERE token = %s", (token,))
    return {"success": True}


@app.get("/api/auth/me", tags=["Auth"])
def auth_me(session_user: dict[str, Any] | None = Depends(get_optional_session_user)):
    if not session_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return {"user": session_user}


@app.post("/api/auth/forgot-password", tags=["Auth"])
def forgot_password(payload: ForgotPasswordRequest):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO password_resets (identifier, created_at) VALUES (%s, %s)",
                (payload.identifier.strip(), utc_now_iso()),
            )
    return {
        "success": True,
        "message": "If an account matches those details, password reset instructions have been recorded.",
    }


# ---------- Bootstrap & Dashboard ----------
@app.get("/api/bootstrap", tags=["Portal"])
def bootstrap(session_user: dict[str, Any] | None = Depends(get_optional_session_user)):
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


@app.get("/api/dashboard/summary", tags=["Dashboard"])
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


# ---------- Patients ----------
@app.get("/api/patients", tags=["Patients"])
def list_patients():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "patients", "created_at DESC, id ASC")


@app.post("/api/patients", status_code=status.HTTP_201_CREATED, tags=["Patients"])
def create_patient(payload: PatientCreate):
    raw = payload.model_dump(exclude_none=False)
    now = utc_now_iso()
    with get_conn() as conn:
        with conn.cursor() as cur:
            pid = next_sequential_id(cur, "patients", "P", 4)
            patient_code = raw.get("patientId") or f"PT--{random.randint(1000, 9999)}"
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
                "lastVisit": raw.get("lastVisit") or datetime.now().strftime("%d %b %Y"),
                "doctor": raw.get("doctor") or "Dr. Arjun Patel",
                "department": raw.get("department") or "Cardiology",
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


@app.put("/api/patients/{patient_id}", tags=["Patients"])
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


@app.delete("/api/patients/{patient_id}", tags=["Patients"])
def delete_patient(patient_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM patients WHERE id = %s OR patient_id = %s", (patient_id, patient_id))
            cur.execute("DELETE FROM patient_records WHERE patient_id = %s", (patient_id,))
    return {"success": True}


# ---------- Patient Records ----------
@app.get("/api/patient-records/{patient_id}", tags=["Patient Records"])
def get_patient_record(patient_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM patient_records WHERE patient_id = %s", (patient_id,))
            row = cur.fetchone()
            if not row:
                return {"overview": {}, "treatments": [], "prescriptions": [], "medicalRecords": [], "billings": []}
            return row["data_json"]


@app.post("/api/patient-records/{patient_id}", status_code=status.HTTP_201_CREATED, tags=["Patient Records"])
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


# ---------- Doctors ----------
@app.get("/api/doctors", tags=["Doctors"])
def list_doctors():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "doctors", "created_at DESC, id ASC")


@app.post("/api/doctors", status_code=status.HTTP_201_CREATED, tags=["Doctors"])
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


@app.put("/api/doctors/{doctor_id}", tags=["Doctors"])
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


@app.put("/api/doctors/{doctor_id}/schedule", tags=["Doctors"])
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


@app.delete("/api/doctors/{doctor_id}", tags=["Doctors"])
def delete_doctor(doctor_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM doctors WHERE id = %s", (doctor_id,))
    return {"success": True}


# ---------- Departments ----------
@app.get("/api/departments", tags=["Departments"])
def list_departments():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "departments", "created_at DESC, id ASC")


@app.post("/api/departments", status_code=status.HTTP_201_CREATED, tags=["Departments"])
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


@app.put("/api/departments/{dept_id}", tags=["Departments"])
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


@app.delete("/api/departments/{dept_id}", tags=["Departments"])
def delete_department(dept_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM departments WHERE id = %s", (dept_id,))
    return {"success": True}


# ---------- Appointments ----------
@app.get("/api/appointments", tags=["Appointments"])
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


@app.post("/api/appointments", status_code=status.HTTP_201_CREATED, tags=["Appointments"])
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


@app.patch("/api/appointments/{apt_id}/status", tags=["Appointments"])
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


@app.delete("/api/appointments/{apt_id}", tags=["Appointments"])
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


# ---------- Users ----------
@app.get("/api/users", tags=["Users"])
def list_users():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "users", "created_at DESC, id ASC")


@app.post("/api/users", status_code=status.HTTP_201_CREATED, tags=["Users"])
def create_user(payload: UserCreate):
    raw = payload.model_dump()
    password = raw.pop("password", None)
    now = utc_now_iso()
    name = raw.get("name") or "New Admin"

    with get_conn() as conn:
        with conn.cursor() as cur:
            user_id = next_sequential_id(cur, "users", "U", 3)
            new_user = {
                **raw,
                "id": user_id,
                "name": name,
                "lastLogin": "Just now",
                "initials": make_initials(name, "AD"),
                "joiningDate": now[:10],
            }
            cur.execute(
                "INSERT INTO users (id, email, status, data_json, created_at, updated_at) VALUES (%s, %s, %s, %s, %s, %s)",
                (user_id, new_user.get("email"), new_user.get("status", "Active"), Json(new_user), now, now),
            )

            if new_user.get("email") and password:
                clean_email = str(new_user["email"]).strip().lower()
                cur.execute("SELECT id FROM auth_users WHERE lower(email) = %s", (clean_email,))
                if not cur.fetchone():
                    hosp = _read_hospital_info(cur)
                    cur.execute(
                        """
                        INSERT INTO auth_users (
                            id, admin_id, email, name, role, department, phone, employee_id,
                            initials, hospital_id, hospital_name, hospital_type, status, password_hash, created_at
                        ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                        """,
                        (
                            f"auth-{user_id}",
                            name,
                            clean_email,
                            name,
                            new_user.get("role", "Admin"),
                            new_user.get("department", "Administration"),
                            new_user.get("phone", ""),
                            f"EMP{user_id[1:]}",
                            new_user["initials"],
                            hosp.get("id", "HOSP-2022-MH-001"),
                            hosp.get("name", "SecurClinic Hospital"),
                            hosp.get("type", "Multi-Specialty"),
                            new_user.get("status", "Active"),
                            hash_password(password),
                            now,
                        ),
                    )
    return new_user


@app.put("/api/users/{user_id}", tags=["Users"])
def update_user(user_id: str, payload: dict[str, Any]):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM users WHERE id = %s", (user_id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="User not found")
            existing = dict(row["data_json"])
            updated = {**existing, **payload, "id": user_id}
            if "name" in payload:
                updated["initials"] = make_initials(updated["name"], existing.get("initials", "AD"))
            cur.execute(
                "UPDATE users SET email = %s, status = %s, data_json = %s, updated_at = %s WHERE id = %s",
                (updated.get("email"), updated.get("status", "Active"), Json(updated), utc_now_iso(), user_id),
            )
    return updated


@app.put("/api/users/{user_id}/password", tags=["Users"])
def update_user_password(user_id: str, payload: PasswordUpdate):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT data_json FROM users WHERE id = %s", (user_id,))
            row = cur.fetchone()
            if not row:
                raise HTTPException(status_code=404, detail="User not found")
            user_obj = dict(row["data_json"])
            cur.execute(
                "SELECT * FROM auth_users WHERE lower(email) = lower(%s) LIMIT 1",
                (user_obj.get("email") or "",),
            )
            auth_row = cur.fetchone()
            if auth_row:
                if payload.currentPassword and not verify_password(payload.currentPassword, auth_row["password_hash"]):
                    raise HTTPException(status_code=401, detail="Current password is incorrect.")
                cur.execute(
                    "UPDATE auth_users SET password_hash = %s WHERE id = %s",
                    (hash_password(payload.newPassword), auth_row["id"]),
                )
    return {"success": True, "message": "Password updated successfully."}


@app.delete("/api/users/{user_id}", tags=["Users"])
def delete_user(user_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM users WHERE id = %s", (user_id,))
    return {"success": True}


# ---------- AI Calls ----------
@app.get("/api/ai-calls", tags=["AI Agents"])
def list_ai_calls():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "ai_calls", "created_at ASC, id ASC")


@app.post("/api/ai-calls", status_code=status.HTTP_201_CREATED, tags=["AI Agents"])
def create_ai_call(payload: dict[str, Any]):
    now = datetime.now()
    call_id = payload.get("id") or f"AI-{int(now.timestamp() * 1000)}"
    patient_name = str(payload.get("patientName") or "Unknown Caller")
    call_obj = {
        "id": call_id,
        "timeOfCall": payload.get("timeOfCall") or now.strftime("%d %b %Y %I:%M %p"),
        "patientName": patient_name,
        "patientPhone": payload.get("patientPhone") or "",
        "patientId": payload.get("patientId") or "",
        "patientAge": payload.get("patientAge") or 0,
        "patientGender": payload.get("patientGender") or "",
        "isNewPatient": bool(payload.get("isNewPatient", True)),
        "callType": payload.get("callType") or "Appointment Booking",
        "status": payload.get("status") or "Completed",
        "duration": payload.get("duration") or "00:30",
        "aiAgent": payload.get("aiAgent") or "SecurAI Voice Agent",
        "callSummary": payload.get("callSummary") or f"Call logged for {patient_name}.",
        "appointmentDetails": payload.get("appointmentDetails") or {},
        "patientDetailsGathered": payload.get("patientDetailsGathered") or {},
        "transcript": payload.get("transcript") if isinstance(payload.get("transcript"), list) else [],
        **{k: v for k, v in payload.items() if k != "id" and v is not None},
    }
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "INSERT INTO ai_calls (id, data_json, created_at) VALUES (%s, %s, %s)",
                (call_id, Json(call_obj), utc_now_iso()),
            )
    return call_obj


# ---------- Hospital Settings ----------
@app.get("/api/hospital", tags=["Hospital Settings"])
def get_hospital():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_hospital_info(cur)


@app.put("/api/hospital", tags=["Hospital Settings"])
def update_hospital(payload: dict[str, Any]):
    with get_conn() as conn:
        with conn.cursor() as cur:
            updated = {**_read_hospital_info(cur), **payload}
            cur.execute(
                "UPDATE hospital_info SET data_json = %s, updated_at = %s WHERE id = 1",
                (Json(updated), utc_now_iso()),
            )
    return updated


# ---------- Backups ----------
@app.get("/api/backups", tags=["Backups"])
def list_backups():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "backups", "created_at DESC, id ASC")


@app.post("/api/backups", status_code=status.HTTP_201_CREATED, tags=["Backups"])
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
