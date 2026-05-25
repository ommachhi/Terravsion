from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from typing import Optional, Dict, Any, List
from uuid import UUID


# Auth Schemas
class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None


class UserCreate(UserBase):
    password: str = Field(..., min_length=8)


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None


class UserResponse(UserBase):
    id: UUID
    username: Optional[str] = None
    is_active: bool
    is_verified: bool = False
    plan: str
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


# Location Schemas
class LocationBase(BaseModel):
    name: str
    display_name: str
    latitude: float
    longitude: float
    country: Optional[str] = None
    region: Optional[str] = None
    city: Optional[str] = None


class LocationResponse(LocationBase):
    id: UUID
    osm_place_id: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Comparison Schemas
class ComparisonCreate(BaseModel):
    location_id: UUID
    year_a: int = Field(ge=1984, le=2024)
    year_b: int = Field(ge=1984, le=2024)


class ComparisonUpdate(BaseModel):
    title: Optional[str] = None
    notes: Optional[str] = None
    is_saved: Optional[bool] = None


class ComparisonResponse(BaseModel):
    id: UUID
    user_id: UUID
    location_id: UUID
    year_a: int
    year_b: int
    image_url_a: Optional[str] = None
    image_url_b: Optional[str] = None
    thumbnail_url: Optional[str] = None
    status: str
    is_saved: bool
    title: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime
    completed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Analysis Schemas
class AnalysisResultResponse(BaseModel):
    id: UUID
    comparison_id: UUID
    urban_growth_pct: float
    vegetation_change_pct: float
    water_change_pct: float
    bare_land_change_pct: float
    confidence_score: float
    ndvi_before: Optional[float] = None
    ndvi_after: Optional[float] = None
    heatmap_url: Optional[str] = None
    ai_summary: Optional[str] = None
    change_metrics: Optional[Dict[str, Any]] = None
    processing_time_seconds: float
    created_at: datetime

    class Config:
        from_attributes = True


# Report Schemas
class ReportCreate(BaseModel):
    comparison_id: UUID
    title: str


class ReportResponse(BaseModel):
    id: UUID
    user_id: UUID
    comparison_id: UUID
    pdf_url: str
    title: str
    created_at: datetime

    class Config:
        from_attributes = True
