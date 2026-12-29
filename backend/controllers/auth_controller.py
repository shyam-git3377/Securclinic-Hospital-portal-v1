"""Health & Auth controller (business logic)."""

from __future__ import annotations

import random
from datetime import datetime
from typing import Any

from fastapi import HTTPException, status
from psycopg2.extras import Json

from config.database import (
    create_session,
    get_conn,
    hash_password,
    make_initials,
    next_sequential_id,
    sanitize_auth_user,
    utc_now_iso,
    verify_password,
)
from controllers.helpers import _extract_bearer, _read_hospital_info
from models.schemas import ForgotPasswordRequest, LoginRequest, RegisterHospitalRequest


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


def logout(authorization: str | None = None):
    token = _extract_bearer(authorization)
    if token:
        with get_conn() as conn:
            with conn.cursor() as cur:
                cur.execute("DELETE FROM sessions WHERE token = %s", (token,))
    return {"success": True}


def auth_me(session_user: dict[str, Any] | None):
    if not session_user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    return {"user": session_user}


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
