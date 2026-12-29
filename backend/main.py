"""SecurClinic Hospital Portal — Python FastAPI Backend (PostgreSQL, MVC Architecture)."""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config.database import init_db
from views import (
    ai_call_routes,
    appointment_routes,
    auth_routes,
    doctor_routes,
    patient_routes,
    portal_routes,
    prescription_pdf_routes,
    system_routes,
    user_routes,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(
    title="SecurClinic Hospital Portal API",
    version="2.0.0",
    description="Python FastAPI + PostgreSQL backend tailored to the SecurClinic React frontend.",
    lifespan=lifespan,
)

FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN")
allowed_origins = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:4173"]
if FRONTEND_ORIGIN and FRONTEND_ORIGIN not in allowed_origins:
    allowed_origins.append(FRONTEND_ORIGIN)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"^http://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request: Request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": str(exc.detail)})


# Register MVC View routers
app.include_router(auth_routes.router)
app.include_router(portal_routes.router)
app.include_router(patient_routes.router)
app.include_router(doctor_routes.router)
app.include_router(appointment_routes.router)
app.include_router(user_routes.router)
app.include_router(ai_call_routes.router)
app.include_router(system_routes.router)
app.include_router(prescription_pdf_routes.router)
