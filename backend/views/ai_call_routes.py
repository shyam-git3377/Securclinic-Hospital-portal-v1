"""AI Calls API routes (View layer)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, status

from controllers import ai_call_controller

router = APIRouter()


@router.get("/api/ai-calls", tags=["AI Agents"])
def list_ai_calls():
    return ai_call_controller.list_ai_calls()


@router.post("/api/ai-calls", status_code=status.HTTP_201_CREATED, tags=["AI Agents"])
def create_ai_call(payload: dict[str, Any]):
    return ai_call_controller.create_ai_call(payload)
