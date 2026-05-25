import logging

from fastapi import APIRouter, HTTPException
import asyncio

from app.schemas.imagery import ImageryFetchRequest, ImageryResponse
from app.services.gee_service import gee_service

router = APIRouter(prefix="/imagery", tags=["imagery"])

logger = logging.getLogger(__name__)

@router.post("/fetch", response_model=ImageryResponse)
async def fetch_imagery(request: ImageryFetchRequest):
    """Fetch satellite imagery for given location and year"""
    try:
        return await asyncio.wait_for(
            asyncio.to_thread(
                gee_service.get_landsat_image,
                request.latitude,
                request.longitude,
                request.year,
                request.bbox_size_km or 10,
                request.max_cloud_cover_pct or 10,
            ),
            timeout=30.0,
        )
    except asyncio.TimeoutError as exc:
        logger.error("Historical imagery fetch timed out")
        raise HTTPException(status_code=504, detail={"error": "timeout", "message": "Historical Landsat imagery request timed out"}) from exc
    except Exception as exc:
        logger.exception("Historical imagery fetch failed")
        raise HTTPException(
            status_code=500,
            detail={"error": exc.__class__.__name__, "message": str(exc)},
        ) from exc

@router.get("/{imagery_id}")
async def get_imagery(imagery_id: str):
    """Get cached imagery by ID"""
    return {
        "id": imagery_id,
        "url": "https://via.placeholder.com/800x600?text=Satellite+Image",
        "year": 2024,
        "source": "Landsat-8",
        "cloud_cover": 5.2,
    }

@router.get("/available-years")
async def get_available_years(lat: float, lon: float):
    """Get available years for given coordinates"""
    return [
        {"year": year, "source": "Landsat Collection 2"}
        for year in range(1984, 2025)
    ]

@router.get("/sources")
async def get_sources():
    """List available imagery sources"""
    return {
        "sources": ["Landsat Collection 2", "Sentinel-2", "MODIS"],
        "start_year": 1984,
        "end_year": 2024,
    }
