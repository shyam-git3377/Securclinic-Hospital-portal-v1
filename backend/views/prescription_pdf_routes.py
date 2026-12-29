"""FastAPI routes for generating individual patient prescription & record PDFs."""

from __future__ import annotations

from fastapi import APIRouter

from controllers import prescription_pdf_controller

router = APIRouter()


@router.get("/api/prescription-pdf/{patient_id}/{prescription_id}", tags=["Prescription PDF"])
def get_prescription_pdf(patient_id: str, prescription_id: str, download: bool = False):
    return prescription_pdf_controller.stream_patient_record_pdf(
        patient_id=patient_id,
        record_type="prescription",
        record_id=prescription_id,
        download=download,
    )


@router.get("/api/record-pdf/{patient_id}/{record_type}/{record_id}", tags=["Prescription PDF"])
def get_patient_record_pdf(patient_id: str, record_type: str, record_id: str, download: bool = False):
    return prescription_pdf_controller.stream_patient_record_pdf(
        patient_id=patient_id,
        record_type=record_type,
        record_id=record_id,
        download=download,
    )
