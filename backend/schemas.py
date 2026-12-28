"""Pydantic v2 request schemas matching the SecurClinic React frontend."""

from __future__ import annotations

from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class FlexibleModel(BaseModel):
    model_config = ConfigDict(extra="allow")


class LoginRequest(BaseModel):
    adminId: str = Field(..., min_length=1)
    password: str = Field(..., min_length=1)


class RegisterHospitalRequest(FlexibleModel):
    hospitalName: str = Field(..., min_length=1)
    hospitalType: str = Field(..., min_length=1)
    hospitalId: str = Field(..., min_length=1)
    mobile: str = Field(..., min_length=1)
    adminName: str = Field(..., min_length=1)
    email: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)
    country: str | None = None
    state: str | None = None
    city: str | None = None
    area: str | None = None


class ForgotPasswordRequest(BaseModel):
    identifier: str = Field(..., min_length=1)


class PatientCreate(FlexibleModel):
    name: str | None = None
    fullName: str | None = None
    patientId: str | None = None
    age: int | str | None = None
    gender: str | None = "Male"
    phone: str | None = ""
    email: str | None = ""
    blood: str | None = None
    bloodGroup: str | None = None
    doctor: str | None = "Dr. Arjun Patel"
    department: str | None = "Cardiology"
    condition: str | None = None
    symptoms: str | None = None


class PatientRecordCreate(BaseModel):
    recordType: str = Field(..., pattern="^(Treatment|Prescriptions|Medical Records|Billings)$")
    recordData: dict[str, Any]


class DoctorCreate(FlexibleModel):
    name: str = "Dr. New Doctor"
    department: str = "Cardiology"
    specialty: str | None = None
    qualification: str = "MBBS, MD"
    title: str | None = None
    experience: str | int | None = "8+ Years"
    consultTime: str = "20 mins"
    workingDays: str = "Mon - Sat"
    phone: str = "+91 98000 12345"
    email: str = "doctor@securclinic.com"
    status: str = "Active"
    patients: int = 0
    rating: float = 4.8
    consultationFee: str | int = "800"
    schedule: dict[str, Any] | None = None


class ScheduleUpdate(FlexibleModel):
    schedule: dict[str, Any] | None = None


class DepartmentCreate(FlexibleModel):
    name: str = Field(..., min_length=1)
    code: str | None = None
    description: str | None = ""
    head: str | None = ""
    doctors: int | None = 0
    status: str = "Active"


class AppointmentCreate(FlexibleModel):
    patient: str = "New Patient"
    patientId: str = "P0011"
    doctor: str = "Dr. Arjun Patel"
    department: str = "Cardiology"
    date: str | None = None
    time: str = "09:30 AM"
    type: str = "Consultation"
    status: str = "Confirmed"
    duration: str = "20 min"
    notes: str = ""


class AppointmentStatusUpdate(BaseModel):
    status: str = Field(..., min_length=1)


class UserCreate(FlexibleModel):
    name: str = "New Admin"
    email: str | None = None
    role: str = "Admin"
    status: str = "Active"
    phone: str | None = ""
    department: str = "Administration"
    password: str | None = None


class PasswordUpdate(BaseModel):
    currentPassword: str | None = None
    newPassword: str = Field(..., min_length=6)


class BackupCreate(BaseModel):
    type: str = "Manual"
