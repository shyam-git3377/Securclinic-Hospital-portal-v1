"""Patients & Patient Records API routes (View layer)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, status

from controllers import patient_controller
from models.schemas import PatientCreate, PatientRecordCreate

router = APIRouter()


@router.get("/api/patients/next-id", tags=["Patients"])
def preview_next_patient_id(year: int | None = None):
    return patient_controller.preview_next_patient_id(year)


@router.get("/api/patients", tags=["Patients"])
def list_patients():
    return patient_controller.list_patients()


@router.post("/api/patients", status_code=status.HTTP_201_CREATED, tags=["Patients"])
def create_patient(payload: PatientCreate):
    return patient_controller.create_patient(payload)


@router.put("/api/patients/{patient_id}", tags=["Patients"])
def update_patient(patient_id: str, payload: dict[str, Any]):
    return patient_controller.update_patient(patient_id, payload)


@router.delete("/api/patients/{patient_id}", tags=["Patients"])
def delete_patient(patient_id: str):
    return patient_controller.delete_patient(patient_id)


@router.get("/api/patient-records/{patient_id}", tags=["Patient Records"])
def get_patient_record(patient_id: str):
    return patient_controller.get_patient_record(patient_id)


@router.post("/api/patient-records/{patient_id}", status_code=status.HTTP_201_CREATED, tags=["Patient Records"])
def add_patient_record(patient_id: str, payload: PatientRecordCreate):
    return patient_controller.add_patient_record(patient_id, payload)
