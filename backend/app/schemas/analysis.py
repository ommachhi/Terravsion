from pydantic import BaseModel
from typing import Optional

class AnalysisResultsResponse(BaseModel):
    id: str
    comparison_id: str
    urban_growth_pct: float
    vegetation_change_pct: float
    water_body_change_pct: float
    bare_land_change_pct: float
    change_confidence: float
    ai_summary: str
    heatmap_url: Optional[str]
    change_pixels: int
    total_pixels: int
