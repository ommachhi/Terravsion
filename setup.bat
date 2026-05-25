@echo off
REM TerraVision Project Setup Script for Windows

echo 🚀 TerraVision Project Setup
echo ============================

REM Check for required tools
echo Checking for required tools...

where docker >nul 2>nul
if errorlevel 1 (
    echo ❌ Docker not found. Please install Docker Desktop.
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo ❌ Node.js not found. Please install Node.js 18+
    exit /b 1
)

where python >nul 2>nul
if errorlevel 1 (
    echo ❌ Python 3 not found. Please install Python 3.11+
    exit /b 1
)

echo ✓ All required tools found!

REM Create .env if it doesn't exist
if not exist .env (
    echo Creating .env file from .env.example...
    copy .env.example .env
    echo ⚠️  Please update .env with your API keys
)

REM Install frontend dependencies
echo Installing frontend dependencies...
cd frontend
call npm install
call npm run build
cd ..

echo.
echo ✅ Setup complete!
echo.
echo Next steps:
echo 1. Update .env with your API keys (GEE, Sentinel Hub, etc.)
echo 2. Run: docker-compose up -d
echo 3. Visit http://localhost:3000
echo.
