const fs = require('fs');

const content = `"""Main FastAPI application entry point"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.v1 import auth, imagery, comparisons, analysis, geocoding, reports
from app.core.config import settings

app = FastAPI(
    title="TerraVision API",
    description="AI-powered Historical Satellite Imagery Comparison",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_prefix = "/api/v1"
app.include_router(auth.router, prefix=api_prefix)
app.include_router(imagery.router, prefix=api_prefix)
app.include_router(comparisons.router, prefix=api_prefix)
app.include_router(analysis.router, prefix=api_prefix)
app.include_router(geocoding.router, prefix=api_prefix)
app.include_router(reports.router, prefix=api_prefix)

@app.get("/")
async def root():
    return {
        "message": "TerraVision API",
        "version": "0.1.0",
        "docs": "/docs",
    }

@app.get("/health")
async def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
`;

fs.writeFileSync('e:/setelight/terravision/backend/app/main.py', content, 'utf8');
console.log('Updated backend main.py');
