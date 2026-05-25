"""Main FastAPI application entry point"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import auth, imagery, comparisons, analysis, geocoding, reports, weather
from app.core.config import settings
from fastapi.staticfiles import StaticFiles

app = FastAPI(
    title="TerraVision API",
    description="AI-powered Historical Satellite Imagery Comparison",
    version="0.1.0",
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # TODO: Restrict to frontend domain in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(imagery.router)
app.include_router(comparisons.router)
app.include_router(analysis.router)
app.include_router(geocoding.router)
app.include_router(reports.router)
app.include_router(weather.router)

# Serve generated static assets (heatmaps, overlays)
app.mount("/static", StaticFiles(directory="app/static"), name="static")

@app.get("/")
async def root():
    return {
        "message": "TerraVision API",
        "version": "0.1.0",
        "docs": "/docs"
    }

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
