from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db

router = APIRouter(prefix="/geocoding", tags=["geocoding"])

@router.get("/search")
async def search_location(q: str):
    """Search location by name using Nominatim"""
    # TODO: Implement geocoding search
    raise HTTPException(status_code=501, detail="Not implemented")

@router.get("/reverse")
async def reverse_geocode(lat: float, lon: float):
    """Reverse geocode coordinates"""
    # TODO: Implement
    raise HTTPException(status_code=501, detail="Not implemented")
