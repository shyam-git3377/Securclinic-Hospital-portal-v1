"""Doctors & Departments API routes (View layer)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, status

from controllers import doctor_controller
from models.schemas import DepartmentCreate, DoctorCreate

router = APIRouter()


@router.get("/api/doctors", tags=["Doctors"])
def list_doctors():
    return doctor_controller.list_doctors()


@router.post("/api/doctors", status_code=status.HTTP_201_CREATED, tags=["Doctors"])
def create_doctor(payload: DoctorCreate):
    return doctor_controller.create_doctor(payload)


@router.put("/api/doctors/{doctor_id}", tags=["Doctors"])
def update_doctor(doctor_id: str, payload: dict[str, Any]):
    return doctor_controller.update_doctor(doctor_id, payload)


@router.put("/api/doctors/{doctor_id}/schedule", tags=["Doctors"])
def update_doctor_schedule(doctor_id: str, payload: dict[str, Any]):
    return doctor_controller.update_doctor_schedule(doctor_id, payload)


@router.delete("/api/doctors/{doctor_id}", tags=["Doctors"])
def delete_doctor(doctor_id: str):
    return doctor_controller.delete_doctor(doctor_id)


@router.get("/api/departments", tags=["Departments"])
def list_departments():
    return doctor_controller.list_departments()


@router.post("/api/departments", status_code=status.HTTP_201_CREATED, tags=["Departments"])
def create_department(payload: DepartmentCreate):
    return doctor_controller.create_department(payload)


@router.put("/api/departments/{dept_id}", tags=["Departments"])
def update_department(dept_id: str, payload: dict[str, Any]):
    return doctor_controller.update_department(dept_id, payload)


@router.delete("/api/departments/{dept_id}", tags=["Departments"])
def delete_department(dept_id: str):
    return doctor_controller.delete_department(dept_id)
