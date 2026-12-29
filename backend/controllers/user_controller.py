"""Users controller (business logic)."""

from __future__ import annotations

from typing import Any

from fastapi import HTTPException
from psycopg2.extras import Json

from config.database import (
    get_conn,
    hash_password,
    make_initials,
    next_sequential_id,
    utc_now_iso,
    verify_password,
)
from controllers.helpers import _read_hospital_info, _read_json_table
from models.schemas import PasswordUpdate, UserCreate


def list_users():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "users", "created_at DESC, id ASC")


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


def delete_user(user_id: str):
    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM users WHERE id = %s", (user_id,))
    return {"success": True}
