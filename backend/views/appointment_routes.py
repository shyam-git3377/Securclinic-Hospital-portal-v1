"""Appointments API routes (View layer)."""

from __future__ import annotations

from fastapi import APIRouter, status

from controllers import appointment_controller
from models.schemas import AppointmentCreate, AppointmentStatusUpdate

router = APIRouter()


@router.get("/api/appointments", tags=["Appointments"])
def list_appointments():
    return appointment_controller.list_appointments()


@router.post("/api/appointments", status_code=status.HTTP_201_CREATED, tags=["Appointments"])
def create_appointment(payload: AppointmentCreate):
    return appointment_controller.create_appointment(payload)


@router.patch("/api/appointments/{apt_id}/status", tags=["Appointments"])
def update_appointment_status(apt_id: str, payload: AppointmentStatusUpdate):
    return appointment_controller.update_appointment_status(apt_id, payload)


@router.delete("/api/appointments/{apt_id}", tags=["Appointments"])
def delete_appointment(apt_id: str):
    return appointment_controller.delete_appointment(apt_id)
