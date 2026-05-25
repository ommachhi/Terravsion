from sqlalchemy import Column, String, Float, Integer, DateTime, UUID, ForeignKey, Boolean, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import uuid

Base = declarative_base()

class Comparison(Base):
    __tablename__ = "comparisons"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False)
    location_name = Column(String, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    year_a = Column(Integer, nullable=False)
    year_b = Column(Integer, nullable=False)
    image_url_a = Column(String, nullable=True)
    image_url_b = Column(String, nullable=True)
    heatmap_url = Column(String, nullable=True)
    status = Column(String, default="pending")  # pending/processing/completed/failed
    created_at = Column(DateTime, default=datetime.utcnow)
    is_public = Column(Boolean, default=False)
