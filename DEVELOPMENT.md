# TerraVision Development Guide

## Getting Started

### Local Development with Docker

```bash
# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down
```

### Without Docker

#### Backend Setup
```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp ../.env.example ../.env
# Edit .env with your settings

# Run migrations (when ready)
alembic upgrade head

# Start server
uvicorn app.main:app --reload
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Database Migrations

### Create a new migration
```bash
cd backend
alembic revision --autogenerate -m "description of changes"
```

### Apply migrations
```bash
cd backend
alembic upgrade head
```

### Rollback
```bash
cd backend
alembic downgrade -1
```

## API Development

1. Define Pydantic schemas in `backend/app/schemas/`
2. Create SQLAlchemy models in `backend/app/models/`
3. Implement business logic in `backend/app/services/`
4. Create API endpoints in `backend/app/api/v1/`
5. For async tasks, use Celery in `backend/app/tasks/`

## Frontend Development

1. Create components in `frontend/src/components/`
2. Create pages in `frontend/src/pages/`
3. Create custom hooks in `frontend/src/hooks/`
4. Use Zustand stores in `frontend/src/store/`
5. Define TypeScript types in `frontend/src/types/`

## Enabling Google Earth Engine

1. Go to https://earthengine.google.com/ and sign up
2. Create a Cloud Project at https://console.cloud.google.com/
3. Enable Earth Engine API
4. Create a Service Account and download the JSON key
5. Save it as `backend/gee-private-key.json`
6. Update `.env` with GEE credentials

## Testing

### Backend
```bash
cd backend
pytest
```

### Frontend
```bash
cd frontend
npm run test
```

## Environment Variables

See `.env.example` for all available environment variables. For local development, most are optional.

## Common Issues

### Port already in use
```bash
# Frontend
lsof -i :3000  # Find process
kill -9 <PID>   # Kill it

# Backend
lsof -i :8000
kill -9 <PID>
```

### Database connection error
Ensure PostgreSQL is running and credentials in `.env` are correct:
```bash
# With Docker
docker-compose ps
docker-compose logs db
```

### Redis connection error
```bash
# With Docker
docker-compose logs redis
```

## Code Style

- **Backend**: Follow PEP 8
- **Frontend**: Use Prettier and ESLint (run `npm run lint`)

## Next Steps

1. Implement Google Earth Engine integration in `backend/app/services/gee_service.py`
2. Build out the Map component with Leaflet
3. Implement the image comparison UI
4. Add AI change detection logic
5. Set up authentication flow
6. Implement API endpoints
7. Add tests
8. Deploy to production

## Architecture Overview

```
Frontend (React)
    ↓
Axios API Client
    ↓
Backend API (FastAPI)
    ├── Sync Endpoints
    └── Async Tasks (Celery)
            ↓
        Redis Queue
            ↓
        Celery Worker
            ├── Image Processing (OpenCV)
            ├── GEE Queries
            └── Analysis
    ↓
PostgreSQL + PostGIS
    (Data Persistence)

    ↓
AWS S3 / R2
    (Image Storage)
```

Happy coding! 🚀
