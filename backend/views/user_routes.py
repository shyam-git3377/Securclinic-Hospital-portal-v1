"""Users API routes (View layer)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, status

from controllers import user_controller
from models.schemas import PasswordUpdate, UserCreate

router = APIRouter()


@router.get("/api/users", tags=["Users"])
def list_users():
    return user_controller.list_users()


@router.post("/api/users", status_code=status.HTTP_201_CREATED, tags=["Users"])
def create_user(payload: UserCreate):
    return user_controller.create_user(payload)


@router.put("/api/users/{user_id}", tags=["Users"])
def update_user(user_id: str, payload: dict[str, Any]):
    return user_controller.update_user(user_id, payload)


@router.put("/api/users/{user_id}/password", tags=["Users"])
def update_user_password(user_id: str, payload: PasswordUpdate):
    return user_controller.update_user_password(user_id, payload)


@router.delete("/api/users/{user_id}", tags=["Users"])
def delete_user(user_id: str):
    return user_controller.delete_user(user_id)
