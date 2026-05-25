"""Sentinel Hub service for fetching Sentinel-2 imagery"""
import logging

logger = logging.getLogger(__name__)

class SentinelHubService:
    def __init__(self):
        # TODO: Initialize with Sentinel Hub credentials
        pass
    
    def get_sentinel2_image(self, lat: float, lon: float, year: int) -> dict:
        """Fetch Sentinel-2 imagery"""
        # TODO: Implement Sentinel Hub API calls
        raise NotImplementedError()

sentinel_service = SentinelHubService()
