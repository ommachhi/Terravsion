from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/reports", tags=["reports"])

@router.post("/generate")
async def generate_report(comparison_id: str):
    """Generate PDF report"""
    # TODO: Implement PDF report generation
    raise HTTPException(status_code=501, detail="Not implemented")

@router.get("/{report_id}")
async def download_report(report_id: str):
    """Download generated PDF"""
    # TODO: Implement
    raise HTTPException(status_code=501, detail="Not implemented")
