import os
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./terravision.db"
    REDIS_URL: str = "redis://redis:6379/0"
    
    # Security
    SECRET_KEY: str = "your-super-secret-key-change-this-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Google Earth Engine
    GEE_SERVICE_ACCOUNT_EMAIL: Optional[str] = None
    GEE_PRIVATE_KEY_PATH: Optional[str] = None
    GEE_PROJECT_ID: Optional[str] = None
    
    # Sentinel Hub
    SENTINELHUB_CLIENT_ID: Optional[str] = None
    SENTINELHUB_CLIENT_SECRET: Optional[str] = None
    
    # AWS S3
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None
    AWS_BUCKET_NAME: str = "terravision-images"
    AWS_REGION: str = "ap-south-1"
    
    # Geocoding
    OPENCAGE_API_KEY: Optional[str] = None
    
    # Weather
    WEATHERSTACK_API_KEY: Optional[str] = None
    
    class Config:
        env_file = ".env"
        case_sensitive = True

settings = Settings()
