# TerraVision — AI Historical Satellite Imagery Comparison

![TerraVision](https://img.shields.io/badge/TerraVision-Live-brightgreen)
![React](https://img.shields.io/badge/React-18.2-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.104-green)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-blue)
![License](https://img.shields.io/badge/License-MIT-green)

TerraVision is an AI-powered historical satellite imagery comparison web application. Search any location on Earth, select two different years, and see a visual side-by-side or swipe-slider comparison of real satellite imagery. The app runs AI analysis to detect changes such as urban growth, vegetation loss, water body changes, and new construction.

## 🌍 Features

- **Real Satellite Imagery**: Access historical Landsat (1984–present) and Sentinel-2 (2015–present) satellite data
- **AI Change Detection**: Automatic analysis detects:
  - Urban growth percentage
  - Vegetation loss (NDVI analysis)
  - Water body changes
  - Construction and bare land expansion
- **Multiple Comparison Modes**:
  - Side-by-side view
  - Swipe slider comparison
  - Timeline playback (animate through years)
- **User Accounts**: Save and organize your comparisons
- **PDF Reports**: Generate detailed reports with statistics and heatmaps
- **Dark Mode**: Modern, clean interface with glassmorphism design

## 🏗️ Tech Stack

### Frontend
- **React.js** 18 + TypeScript
- **Tailwind CSS** v3 — styling
- **Leaflet.js** + react-leaflet — interactive maps
- **React Query (TanStack Query)** — data fetching & caching
- **Zustand** — global state management
- **Vite** — build tool
- **Framer Motion** — animations
- **Recharts** — data visualization

### Backend
- **FastAPI** — REST API server
- **Python 3.11+**
- **PostgreSQL 15** + PostGIS — spatial database
- **Redis 7** — caching & Celery broker
- **Celery** — async task queue for image processing
- **SQLAlchemy** (async) — ORM
- **OpenCV** — image processing & change detection
- **NumPy** — numerical operations

### Satellite & Geo APIs
- **Google Earth Engine** — primary satellite imagery source
- **Sentinel Hub** — Sentinel-2 imagery fallback
- **OpenStreetMap Nominatim** — free geocoding
- **Cloudflare R2** / AWS S3 — image storage

## 📦 Quick Start

### Prerequisites
- Docker & Docker Compose
- Node.js 18+
- Python 3.11+
- Git

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/terravision.git
   cd terravision
   ```

2. **Create environment file**
   ```bash
   cp .env.example .env
   # Edit .env with your API keys (GEE, Sentinel Hub, AWS, etc.)
   ```

3. **Start services with Docker**
   ```bash
   docker-compose up -d
   ```

4. **Access the app**
   - Frontend: http://localhost:3000
   - Backend API Docs: http://localhost:8000/docs
   - Database: localhost:5432

## 🚀 Development

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Run Celery Worker
```bash
cd backend
celery -A app.tasks.celery_tasks worker --loglevel=info
```

## 📊 API Documentation

Once the backend is running, visit http://localhost:8000/docs for interactive Swagger UI documentation.

### Key Endpoints
- `POST /api/v1/auth/register` — Register user
- `POST /api/v1/auth/login` — Login
- `POST /api/v1/imagery/fetch` — Fetch satellite image for location + year
- `POST /api/v1/comparisons/` — Create comparison job
- `GET /api/v1/comparisons/{id}` — Get comparison results
- `POST /api/v1/analysis/run` — Run AI analysis
- `POST /api/v1/reports/generate` — Generate PDF report

## 🗄️ Database Schema

**users** — User accounts with authentication
**comparisons** — Saved satellite image comparisons
**analysis_results** — AI analysis output for each comparison
**imagery_cache** — Cached satellite images to reduce API calls

## 🌐 Deployment

### Frontend (Vercel)
1. Push to GitHub
2. Connect GitHub repo to Vercel
3. Set `VITE_API_BASE_URL` environment variable
4. Auto-deploys on push

### Backend (Railway)
1. Push to GitHub
2. Connect to Railway
3. Add PostgreSQL and Redis services
4. Set environment variables
5. Deploy

### Database (Supabase)
1. Create Supabase project
2. Enable PostGIS extension
3. Copy connection string to `DATABASE_URL`

### Storage (Cloudflare R2)
1. Create R2 bucket
2. Generate API token
3. Configure S3 credentials

## 📚 Project Structure

```
terravision/
├── frontend/                 # React web app
│   ├── src/
│   │   ├── api/             # API client & calls
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── store/           # Zustand stores
│   │   ├── hooks/           # Custom hooks
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Utilities
│   └── package.json
├── backend/                  # FastAPI server
│   ├── app/
│   │   ├── api/v1/          # API endpoints
│   │   ├── models/          # SQLAlchemy models
│   │   ├── schemas/         # Pydantic schemas
│   │   ├── services/        # Business logic
│   │   ├── tasks/           # Celery tasks
│   │   └── main.py          # App entry
│   ├── alembic/             # Database migrations
│   └── requirements.txt
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔐 Security

- JWT-based authentication (30-min access token, 7-day refresh)
- Password hashing with bcrypt
- CORS protection
- Rate limiting (free: 10 req/min, pro: 100 req/min)
- Environment variables for all secrets
- SQL injection protection (SQLAlchemy ORM)
- HTTPS in production

## 🎯 MVP Roadmap

**Week 1-2:** Backend foundation (FastAPI, auth, database, GEE API)
**Week 3-4:** Frontend foundation (React, map, layout, routing)
**Week 5-6:** Core comparison features (side-by-side, swipe, async jobs)
**Week 7-8:** AI analysis (OpenCV, NDVI, change detection, heatmaps)
**Week 9-10:** Polish (dashboard, PDF reports, timeline, optimizations)

## 🤝 Contributing

Contributions are welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Open a pull request

## 📄 License

MIT License — see LICENSE file for details

## 📬 Contact & Support

- **Issues**: GitHub Issues
- **Discussions**: GitHub Discussions
- **Email**: support@terravision.app

---

**Build with ❤️ to make Earth's changes visible**
