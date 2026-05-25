from fastapi import APIRouter, HTTPException, status
from app.schemas.auth import UserRegisterRequest, UserLoginRequest, UserResponse, TokenResponse
import uuid
from datetime import datetime

router = APIRouter(prefix="/auth", tags=["auth"])

# Mock user database
MOCK_USERS = {}

@router.post("/register", response_model=UserResponse)
async def register(user: UserRegisterRequest):
    """Register a new user"""
    user_id = str(uuid.uuid4())
    user_data = {
        "id": user_id,
        "email": user.email,
        "username": user.email.split('@')[0],
        "is_active": True,
        "plan": "free",
        "created_at": datetime.utcnow().isoformat(),
    }
    MOCK_USERS[user_id] = user_data
    return user_data

@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLoginRequest):
    """Login user and return JWT token"""
    # For demo: accept any email/password
    token = f"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.{uuid.uuid4()}"
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_in=1800
    )

@router.get("/me", response_model=UserResponse)
async def get_current_user():
    """Get current user info"""
    # Return demo user
    return UserResponse(
        id="demo_user",
        email="user@example.com",
        username="demouser",
        is_active=True,
        plan="free",
        created_at=datetime.utcnow().isoformat(),
    )

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token():
    """Refresh JWT token"""
    token = f"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.{uuid.uuid4()}"
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        expires_in=1800
    )
