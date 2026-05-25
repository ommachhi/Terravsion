from fastapi import APIRouter, HTTPException
from typing import List
import uuid
from datetime import datetime
from pydantic import BaseModel

router = APIRouter(prefix="/comparisons", tags=["comparisons"])

class ComparisonItem(BaseModel):
    id: str
    location_name: str
    latitude: float
    longitude: float
    year_a: int
    year_b: int
    image_url_a: str | None = None
    image_url_b: str | None = None
    heatmap_url: str | None = None
    status: str = "completed"
    change_percent: float
    created_at: str

MOCK_COMPARISONS = [
    {
        "id": "comp_1",
        "location_name": "New York",
        "latitude": 40.7128,
        "longitude": -74.0060,
        "year_a": 2000,
        "year_b": 2024,
        "image_url_a": "https://via.placeholder.com/400x300?text=NYC+2000",
        "image_url_b": "https://via.placeholder.com/400x300?text=NYC+2024",
        "heatmap_url": "https://via.placeholder.com/400x300?text=Heatmap",
        "status": "completed",
        "change_percent": 12.5,
        "created_at": datetime.utcnow().isoformat(),
    }
]

@router.post("/", response_model=ComparisonItem)
async def create_comparison(location: str, lat: float, lon: float, year_a: int, year_b: int):
    """Create new comparison job"""
    comp_id = str(uuid.uuid4())
    comp = ComparisonItem(
        id=comp_id,
        location_name=location,
        latitude=lat,
        longitude=lon,
        year_a=year_a,
        year_b=year_b,
        status="processing",
        change_percent=0,
        created_at=datetime.utcnow().isoformat(),
    )
    MOCK_COMPARISONS.append(comp.dict())
    return comp

@router.get("/{comparison_id}", response_model=ComparisonItem)
async def get_comparison(comparison_id: str):
    """Get comparison status and results"""
    for comp in MOCK_COMPARISONS:
        if comp["id"] == comparison_id:
            return comp
    raise HTTPException(status_code=404, detail="Comparison not found")

@router.get("/", response_model=List[ComparisonItem])
async def list_comparisons():
    """List user's saved comparisons"""
    return MOCK_COMPARISONS

@router.delete("/{comparison_id}")
async def delete_comparison(comparison_id: str):
    """Delete a comparison"""
    global MOCK_COMPARISONS
    MOCK_COMPARISONS = [c for c in MOCK_COMPARISONS if c["id"] != comparison_id]
    return {"status": "deleted"}

@router.patch("/{comparison_id}/share")
async def toggle_share(comparison_id: str):
    """Toggle public/private"""
    for comp in MOCK_COMPARISONS:
        if comp["id"] == comparison_id:
            return {"status": "shared"}
    raise HTTPException(status_code=404, detail="Comparison not found")
