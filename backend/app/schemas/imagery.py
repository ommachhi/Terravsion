from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ImageryFetchRequest(BaseModel):
    latitude: float
    longitude: float
    year: int
    bbox_size_km: Optional[int] = 10
    max_cloud_cover_pct: Optional[float] = 10

class ImageryResponse(BaseModel):
    image_url: str
    thumbnail_url: Optional[str]
    cloud_cover_pct: Optional[float]
    source: str
    max_native_zoom: int = 18
    collection: Optional[str] = None
    date_range: Optional[dict[str, str]] = None
    fallback_used: bool = False
    from_cache: bool = False

class AvailableYearsResponse(BaseModel):
    years: list[int]
    earliest: int
    latest: int
