"""Portal bootstrap & Dashboard API routes (View layer)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends

from controllers import portal_controller
from controllers.helpers import get_optional_session_user

router = APIRouter()


@router.get("/api/bootstrap", tags=["Portal"])
def bootstrap(session_user: dict[str, Any] | None = Depends(get_optional_session_user)):
    return portal_controller.bootstrap(session_user)


@router.get("/api/dashboard/summary", tags=["Dashboard"])
def dashboard_summary():
    return portal_controller.dashboard_summary()
