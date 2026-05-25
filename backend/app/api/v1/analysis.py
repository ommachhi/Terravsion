from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool
from app.utils.image_analysis import analyze_bbox_pixel_diff
from typing import Optional

router = APIRouter(prefix="/analysis", tags=["analysis"])


class PixelDiffRequest(BaseModel):
    bbox: list  # [south, north, west, east]
    zoom: int = 12
    templateA: str
    templateB: str
    blur: Optional[int] = 1


@router.post('/pixel-diff')
async def pixel_diff(req: PixelDiffRequest, background_tasks: BackgroundTasks):
    """Compute pixel-level difference heatmap for bbox at given zoom using two tile templates.

    Templates should contain {z}, {x}, and {y} placeholders using slippy map XYZ scheme.
    Returns a URL to a generated heatmap PNG.
    """
    try:
        # Run CPU-bound work in threadpool
        out_path, key = await run_in_threadpool(analyze_bbox_pixel_diff, req.bbox, req.zoom, req.templateA, req.templateB, req.blur)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

    # Build static URL
    filename = f"analysis/heat_{key}.png"
    url = f"/static/{filename}"
    return {"heatmap_url": url, "key": key}
