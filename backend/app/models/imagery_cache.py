from sqlalchemy import Column, String, Float, Integer, DateTime, UUID, ForeignKey, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import uuid

Base = declarative_base()

class ImageryCache(Base):
    __tablename__ = "imagery_cache"
    
    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    location_hash = Column(String, index=True, nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    year = Column(Integer, nullable=False)
    source = Column(String, nullable=False)  # GEE/SENTINEL/LANDSAT
    image_url = Column(String, nullable=False)
    thumbnail_url = Column(String, nullable=True)
    cloud_cover_pct = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)
