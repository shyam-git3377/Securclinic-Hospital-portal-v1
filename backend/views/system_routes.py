"""Hospital Settings & Backups API routes (View layer)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, status

from controllers import system_controller
from models.schemas import BackupCreate

router = APIRouter()


@router.get("/api/hospital", tags=["Hospital Settings"])
def get_hospital():
    return system_controller.get_hospital()


@router.put("/api/hospital", tags=["Hospital Settings"])
def update_hospital(payload: dict[str, Any]):
    return system_controller.update_hospital(payload)


@router.get("/api/backups", tags=["Backups"])
def list_backups():
    return system_controller.list_backups()


@router.post("/api/backups", status_code=status.HTTP_201_CREATED, tags=["Backups"])
def create_backup(payload: BackupCreate):
    return system_controller.create_backup(payload)
