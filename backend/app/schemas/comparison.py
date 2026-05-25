from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class ComparisonCreateRequest(BaseModel):
    location_name: str
    latitude: float
    longitude: float
    year_a: int
    year_b: int

class ComparisonResponse(BaseModel):
    id: str
    location_name: str
    latitude: float
    longitude: float
    year_a: int
    year_b: int
    image_url_a: Optional[str]
    image_url_b: Optional[str]
    heatmap_url: Optional[str]
    status: str
    created_at: datetime
    is_public: bool
