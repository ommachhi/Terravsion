from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.dependencies import get_db, get_current_user
from app.db.models import Location, User
from app.schemas import LocationResponse
from typing import List

router = APIRouter(prefix="/locations", tags=["locations"])

# Mock location data
MOCK_LOCATIONS = [
    {
        "name": "Makarpura, Vadodara",
        "display_name": "Makarpura Industrial Area, Vadodara, India",
        "latitude": 22.14,
        "longitude": 71.75,
        "country": "India",
        "region": "Gujarat",
        "city": "Vadodara",
        "osm_place_id": "123456"
    },
    {
        "name": "Dubai",
        "display_name": "Dubai, United Arab Emirates",
        "latitude": 25.2048,
        "longitude": 55.2708,
        "country": "UAE",
        "region": "Dubai",
        "city": "Dubai",
        "osm_place_id": "123457"
    },
    {
        "name": "Amazon Rainforest",
        "display_name": "Amazon Rainforest, Brazil",
        "latitude": -3.4653,
        "longitude": -62.2159,
        "country": "Brazil",
        "region": "Amazonas",
        "city": "Manaus",
        "osm_place_id": "123458"
    },
]

@router.get("/search", response_model=List[LocationResponse])
async def search_locations(
    q: str = Query(..., min_length=1),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Search for locations by name"""
    q_lower = q.lower()
    results = [
        LocationResponse(**loc) for loc in MOCK_LOCATIONS
        if q_lower in loc["name"].lower() or q_lower in loc["display_name"].lower()
    ]
    return results

@router.get("/autocomplete", response_model=List[LocationResponse])
async def autocomplete_locations(
    q: str = Query(..., min_length=2),
    current_user: User = Depends(get_current_user)
):
    """Autocomplete location search"""
    q_lower = q.lower()
    results = [
        LocationResponse(**loc) for loc in MOCK_LOCATIONS
        if q_lower in loc["name"].lower()
    ]
    return results[:5]

@router.get("/geocode", response_model=LocationResponse)
async def geocode_location(
    lat: float = Query(...),
    lon: float = Query(...),
    current_user: User = Depends(get_current_user)
):
    """Reverse geocode coordinates"""
    # Find nearest mock location
    nearest = min(
        MOCK_LOCATIONS,
        key=lambda x: abs(x["latitude"] - lat) + abs(x["longitude"] - lon)
    )
    return LocationResponse(**nearest)
