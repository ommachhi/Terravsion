from sqlalchemy import Column, String, Integer, Float, DateTime, Boolean, Text, UUID, JSON
from sqlalchemy.dialects.postgresql import UUID as PG_UUID
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
import uuid

Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    plan = Column(String, default="free")
    api_calls_count = Column(Integer, default=0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class Location(Base):
    __tablename__ = "locations"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False)
    display_name = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    country = Column(String)
    region = Column(String)
    city = Column(String)
    osm_place_id = Column(String, unique=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Comparison(Base):
    __tablename__ = "comparisons"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False)
    location_id = Column(UUID(as_uuid=True), nullable=False)
    year_a = Column(Integer, nullable=False)
    year_b = Column(Integer, nullable=False)
    image_url_a = Column(String, nullable=True)
    image_url_b = Column(String, nullable=True)
    thumbnail_url = Column(String, nullable=True)
    status = Column(String, default="pending")  # pending, processing, complete, failed
    is_saved = Column(Boolean, default=False)
    title = Column(String, nullable=True)
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    completed_at = Column(DateTime(timezone=True), nullable=True)


class AnalysisResult(Base):
    __tablename__ = "analysis_results"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    comparison_id = Column(UUID(as_uuid=True), unique=True, nullable=False)
    urban_growth_pct = Column(Float, nullable=False)
    vegetation_change_pct = Column(Float, nullable=False)
    water_change_pct = Column(Float, nullable=False)
    bare_land_change_pct = Column(Float, nullable=False)
    confidence_score = Column(Float, nullable=False)
    ndvi_before = Column(Float, nullable=True)
    ndvi_after = Column(Float, nullable=True)
    heatmap_url = Column(String, nullable=True)
    ai_summary = Column(Text, nullable=True)
    change_metrics = Column(JSON, nullable=True)
    processing_time_seconds = Column(Float, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


class Report(Base):
    __tablename__ = "reports"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), nullable=False)
    comparison_id = Column(UUID(as_uuid=True), nullable=False)
    pdf_url = Column(String, nullable=False)
    title = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
