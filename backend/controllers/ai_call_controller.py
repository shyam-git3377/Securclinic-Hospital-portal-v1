"""AI Calls controller (business logic)."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from psycopg2.extras import Json

from config.database import get_conn, utc_now_iso
from controllers.helpers import _read_json_table


def list_ai_calls():
    with get_conn() as conn:
        with conn.cursor() as cur:
            return _read_json_table(cur, "ai_calls", "created_at ASC, id ASC")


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
