"""Google Earth Engine service for fetching satellite imagery"""

from __future__ import annotations

from functools import lru_cache
import logging
import math
from typing import Any, Iterable

try:
    import ee
except ImportError:  # pragma: no cover - optional dependency in development
    ee = None

from app.core.config import settings

logger = logging.getLogger(__name__)


class GoogleEarthEngineService:
    def __init__(self):
        self.authenticated = False
        self._authenticate()

    def _authenticate(self):
        """Initialize and authenticate with Google Earth Engine."""
        if ee is None:
            logger.warning("Google Earth Engine package is not installed")
            self.authenticated = False
            return

        try:
            if settings.GEE_SERVICE_ACCOUNT_EMAIL and settings.GEE_PRIVATE_KEY_PATH:
                credentials = ee.ServiceAccountCredentials(
                    settings.GEE_SERVICE_ACCOUNT_EMAIL,
                    key_file=settings.GEE_PRIVATE_KEY_PATH,
                )
                ee.Initialize(credentials, project=settings.GEE_PROJECT_ID)
            else:
                ee.Initialize(project=settings.GEE_PROJECT_ID)

            self.authenticated = True
            logger.info("Google Earth Engine authenticated")
        except Exception as exc:
            logger.warning("Failed to authenticate with GEE: %s", exc)
            self.authenticated = False

    @staticmethod
    def _rectangle_from_point(lat: float, lon: float, bbox_size_km: int) -> Any:
        if ee is None:
            raise RuntimeError("Google Earth Engine is not installed")

        half_km = max(1, bbox_size_km) / 2.0
        lat_delta = half_km / 111.32
        lon_delta = half_km / max(0.01, 111.32 * abs(math.cos(math.radians(lat))))
        return ee.Geometry.Rectangle([lon - lon_delta, lat - lat_delta, lon + lon_delta, lat + lat_delta])

    @staticmethod
    def _year_window(year: int) -> tuple[str, str]:
        return f"{year}-01-01", f"{year + 1}-01-01"

    @staticmethod
    def _collection_specs(year: int) -> list[tuple[str, tuple[str, str, str]]]:
        if year <= 1993:
            return [
                ("LANDSAT/LT04/C02/T1_L2", ("SR_B1", "SR_B2", "SR_B3")),
                ("LANDSAT/LT05/C02/T1_L2", ("SR_B1", "SR_B2", "SR_B3")),
            ]

        if year <= 2012:
            return [
                ("LANDSAT/LT05/C02/T1_L2", ("SR_B1", "SR_B2", "SR_B3")),
                ("LANDSAT/LE07/C02/T1_L2", ("SR_B1", "SR_B2", "SR_B3")),
            ]

        if year <= 2020:
            return [
                ("LANDSAT/LC08/C02/T1_L2", ("SR_B2", "SR_B3", "SR_B4")),
            ]

        return [
            ("LANDSAT/LC08/C02/T1_L2", ("SR_B2", "SR_B3", "SR_B4")),
            ("LANDSAT/LC09/C02/T1_L2", ("SR_B2", "SR_B3", "SR_B4")),
        ]

    @staticmethod
    def _cloud_thresholds(requested: float) -> list[float]:
        preferred = max(0.0, min(requested, 10.0))
        candidates = [preferred, 10.0, 20.0, 40.0, 60.0, 100.0]
        seen: set[float] = set()
        ordered: list[float] = []
        for value in candidates:
            if value not in seen:
                seen.add(value)
                ordered.append(value)
        return ordered

    @staticmethod
    def _mask_and_scale(image: Any, source_bands: Iterable[str]):
        if ee is None:
            raise RuntimeError("Google Earth Engine is not installed")

        qa_pixel = image.select("QA_PIXEL")
        qa_radsat = image.select("QA_RADSAT")
        cloud_mask = (
            qa_pixel.bitwiseAnd(1 << 0).eq(0)
            .And(qa_pixel.bitwiseAnd(1 << 1).eq(0))
            .And(qa_pixel.bitwiseAnd(1 << 2).eq(0))
            .And(qa_pixel.bitwiseAnd(1 << 3).eq(0))
            .And(qa_pixel.bitwiseAnd(1 << 4).eq(0))
            .And(qa_pixel.bitwiseAnd(1 << 5).eq(0))
        )

        scaled = image.select(list(source_bands)).multiply(0.0000275).add(-0.2)
        return scaled.updateMask(cloud_mask).updateMask(qa_radsat.eq(0)).rename(["red", "green", "blue"]) \
            .copyProperties(image, ["system:time_start", "CLOUD_COVER", "DATE_ACQUIRED"])

    def _build_composite_collection(self, year: int, bounds: Any, max_cloud_cover_pct: float):
        if ee is None:
            raise RuntimeError("Google Earth Engine is not installed")

        start_date, end_date = self._year_window(year)
        collections = []
        for collection_id, bands in self._collection_specs(year):
            collection = (
                ee.ImageCollection(collection_id)
                .filterBounds(bounds)
                .filterDate(start_date, end_date)
                .filter(ee.Filter.lte("CLOUD_COVER", max_cloud_cover_pct))
                .sort("CLOUD_COVER")
                .map(lambda image, source_bands=bands: self._mask_and_scale(image, source_bands))
            )
            collections.append(collection)

        if not collections:
            raise RuntimeError("No Landsat collections available")

        merged = collections[0]
        for collection in collections[1:]:
            merged = merged.merge(collection)
        return merged

    def _build_map_url(self, image: Any, vis_params: dict[str, Any]) -> str:
        if ee is None:
            raise RuntimeError("Google Earth Engine is not installed")

        map_id = image.getMapId(vis_params)
        if isinstance(map_id, dict):
            url_format = map_id.get("url_format")
            if url_format:
                return url_format

            map_identifier = map_id["mapid"]
            token = map_id.get("token")
            base_url = f"https://earthengine.googleapis.com/map/{map_identifier}/{{z}}/{{x}}/{{y}}"
            if token:
                return f"{base_url}?token={token}"
            return base_url

        raise RuntimeError("Failed to create Earth Engine map URL")

    @lru_cache(maxsize=256)
    def _cached_landsat_image(
        self,
        lat: float,
        lon: float,
        year: int,
        bbox_size_km: int,
        max_cloud_cover_pct: float,
    ) -> dict:
        if not self.authenticated:
            raise RuntimeError("Google Earth Engine is unavailable")

        bounds = self._rectangle_from_point(lat, lon, bbox_size_km)
        thresholds = self._cloud_thresholds(max_cloud_cover_pct)
        start_date, end_date = self._year_window(year)

        selected_collection = None
        selected_threshold = thresholds[-1]
        selected_cloud_cover = None

        for threshold in thresholds:
            merged = self._build_composite_collection(year, bounds, threshold)
            try:
                available = int(merged.size().getInfo())
            except Exception as exc:
                logger.warning("Unable to inspect Landsat collection size for %s: %s", year, exc)
                available = 0

            if available <= 0:
                continue

            selected_collection = merged
            selected_threshold = threshold
            try:
                selected_cloud_cover = float(merged.first().get("CLOUD_COVER").getInfo())
            except Exception:
                selected_cloud_cover = threshold
            break

        if selected_collection is None:
            raise RuntimeError(f"No Landsat imagery available for {year}")

        composite = selected_collection.median().clip(bounds)
        vis_params = {
            "bands": ["red", "green", "blue"],
            "min": 0.03,
            "max": 0.35,
            "gamma": 1.15,
        }

        image_url = self._build_map_url(composite.visualize(**vis_params), {})

        return {
            "image_url": image_url,
            "thumbnail_url": image_url,
            "cloud_cover_pct": selected_cloud_cover,
            "source": "Landsat Collection 2",
            "max_native_zoom": 18,
            "collection": ", ".join(spec[0].split("/")[1] for spec in self._collection_specs(year)),
            "date_range": {"start": start_date, "end": end_date},
            "fallback_used": selected_threshold > min(max_cloud_cover_pct, 10.0),
            "from_cache": False,
        }

    def get_landsat_image(self, lat: float, lon: float, year: int, bbox_size_km: int = 10, max_cloud_cover_pct: float = 10) -> dict:
        """Fetch a yearly Landsat Collection 2 median composite for a location."""
        before_hits = self._cached_landsat_image.cache_info().hits
        result = dict(self._cached_landsat_image(round(lat, 5), round(lon, 5), year, bbox_size_km, round(max_cloud_cover_pct, 2)))
        after_hits = self._cached_landsat_image.cache_info().hits
        result["from_cache"] = after_hits > before_hits
        print("Using GEE imagery for year:", year)
        print("Generated Tile URL:", result.get("image_url"))
        return result

    def get_sentinel_image(self, lat: float, lon: float, year: int) -> dict:
        """Fetch Sentinel-2 imagery."""
        raise NotImplementedError()


gee_service = GoogleEarthEngineService()
