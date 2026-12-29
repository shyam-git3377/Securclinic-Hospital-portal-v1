"""Controller for individual patient prescription & record PDFs."""

from __future__ import annotations

import re
from typing import Any

from fastapi import HTTPException
from fastapi.responses import Response

from config.database import get_conn
from controllers.helpers import _read_hospital_info
from prescription_pdf import generate_patient_record_pdf

RECORD_KEY_MAP = {
    "prescription": "prescriptions",
    "prescriptions": "prescriptions",
    "treatment": "treatments",
    "treatments": "treatments",
    "medical-record": "medicalRecords",
    "medical-records": "medicalRecords",
    "billing": "billings",
    "billings": "billings",
}

NORMALIZED_TYPE_MAP = {
    "prescriptions": "prescription",
    "treatments": "treatment",
    "medicalRecords": "medical-record",
    "billings": "billing",
}


def _safe_filename(text: str) -> str:
    clean = re.sub(r"[^A-Za-z0-9_-]+", "_", str(text or "").strip()).strip("_")
    return clean or "document"


def _find_doctor(cur: Any, doctor_name: str | None, fallback_dept: str | None, fallback_reg: str | None) -> dict[str, Any]:
    if doctor_name:
        cur.execute(
            "SELECT data_json FROM doctors WHERE lower(data_json->>'name') = lower(%s) LIMIT 1",
            (doctor_name.strip(),),
        )
        row = cur.fetchone()
        if row:
            doc = dict(row["data_json"])
            if fallback_reg and not doc.get("regNo"):
                doc["regNo"] = fallback_reg
            return doc
    return {
        "name": doctor_name or "Attending Physician",
        "qualification": "MBBS, MD",
        "department": fallback_dept or "",
        "regNo": fallback_reg or "",
    }


def stream_patient_record_pdf(patient_id: str, record_type: str, record_id: str, download: bool = False) -> Response:
    rec_key = RECORD_KEY_MAP.get(record_type.strip().lower())
    if not rec_key:
        raise HTTPException(status_code=400, detail=f"Unsupported record type '{record_type}'.")

    with get_conn() as conn:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, data_json FROM patients WHERE id = %s OR patient_id = %s LIMIT 1",
                (patient_id, patient_id),
            )
            pt_row = cur.fetchone()
            if not pt_row:
                raise HTTPException(status_code=404, detail="Patient not found")
            patient = dict(pt_row["data_json"])
            resolved_pid = pt_row["id"]

            cur.execute("SELECT data_json FROM patient_records WHERE patient_id = %s", (resolved_pid,))
            rec_row = cur.fetchone()
            if not rec_row:
                raise HTTPException(status_code=404, detail="Patient record not found")

            items = (rec_row["data_json"] or {}).get(rec_key) or []
            target = next(
                (
                    item
                    for item in items
                    if str(item.get("id") or "") == record_id
                    or str(item.get("invoiceNumber") or "") == record_id
                ),
                None,
            )
            if not target:
                raise HTTPException(status_code=404, detail=f"{record_type} '{record_id}' not found for this patient")

            doctor_name = target.get("doctor") or target.get("uploadedBy") or target.get("billedBy") or patient.get("doctor")
            doctor_dept = target.get("doctorDept") or target.get("uploadedByDept") or patient.get("department")
            doctor_reg = target.get("doctorReg") or ""
            doctor = _find_doctor(cur, doctor_name, doctor_dept, doctor_reg)
            hospital = _read_hospital_info(cur)

    norm_type = NORMALIZED_TYPE_MAP[rec_key]
    pdf_bytes = generate_patient_record_pdf(
        record_type=norm_type,
        patient=patient,
        record=target,
        doctor=doctor,
        hospital=hospital,
    )
    filename = f"{_safe_filename(patient.get('name', 'Patient'))}_{_safe_filename(norm_type)}_{_safe_filename(record_id)}.pdf"
    disposition = "attachment" if download else "inline"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'{disposition}; filename="{filename}"'},
    )
