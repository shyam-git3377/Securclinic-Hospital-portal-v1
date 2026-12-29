"""Health & Auth API routes (View layer)."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Header, status

from controllers import auth_controller
from controllers.helpers import get_optional_session_user
from models.schemas import ForgotPasswordRequest, LoginRequest, RegisterHospitalRequest

router = APIRouter()


@router.get("/api/health", tags=["Health"])
def health_check():
    return auth_controller.health_check()


@router.post("/api/auth/login", tags=["Auth"])
def login(payload: LoginRequest):
    return auth_controller.login(payload)


@router.post("/api/auth/register", status_code=status.HTTP_201_CREATED, tags=["Auth"])
def register_hospital(payload: RegisterHospitalRequest):
    return auth_controller.register_hospital(payload)


@router.post("/api/auth/logout", tags=["Auth"])
def logout(authorization: str | None = Header(default=None)):
    return auth_controller.logout(authorization)


@router.get("/api/auth/me", tags=["Auth"])
def auth_me(session_user: dict[str, Any] | None = Depends(get_optional_session_user)):
    return auth_controller.auth_me(session_user)


@router.post("/api/auth/forgot-password", tags=["Auth"])
def forgot_password(payload: ForgotPasswordRequest):
    return auth_controller.forgot_password(payload)
