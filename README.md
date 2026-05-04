# ELD Trip Planner

A full-stack Electronic Logging Device (ELD) Trip Planner app built for the Spotter Full Stack Developer Assessment.

## Tech Stack

| Layer | Tech |
|-------|------|
| Backend | Django + Django REST Framework (Python) |
| Frontend | React (Vite) + React-Bootstrap + custom CSS |
| Database | MongoDB Atlas (via pymongo) |
| Map | Leaflet.js with OpenStreetMap |
| Routing | OSRM public API |
| Geocoding | OpenStreetMap Nominatim |

## Features

- **HOS Compliance**: 70hr/8-day cycle, 11hr drive limit, 14hr on-duty window, 10hr rest, 30-min breaks
- **Interactive Route Map**: Leaflet with color-coded stop markers and full route polyline
- **ELD Log Sheets**: Canvas-drawn daily logs replicating real paper ELD forms, with PDF download
- **Trip Summary**: Stop timeline, stat cards, 70hr cycle tracking with warnings
- **MongoDB Storage**: Every trip calculation stored as a document

## Setup Instructions

### Backend (Django)

```bash
cd eld-backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env       # Edit with your values
python manage.py migrate
python manage.py runserver 8000
```

### Frontend (React)

```bash
cd eld-trip-planner
npm install
cp .env.example .env       # Edit with your values
npm run dev
```

## Environment Variables

### Backend (`eld-backend/.env`)

```
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/eld_db
SECRET_KEY=your-django-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
```

### Frontend (`eld-trip-planner/.env`)

```
VITE_API_URL=http://localhost:8000
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/trip/calculate/` | Calculate a trip (HOS-compliant) |
| GET | `/api/health/` | Health check |

### POST `/api/trip/calculate/`

**Request:**
```json
{
  "current_location": "Chicago, IL",
  "pickup_location": "Indianapolis, IN",
  "dropoff_location": "Nashville, TN",
  "cycle_used_hours": 12
}
```

**Response:**
```json
{
  "route_polyline": [[lat, lng], ...],
  "stops": [{ "type": "start", "location": "...", "arrival_time": "...", "duration": 0, "lat": ..., "lng": ... }],
  "daily_logs": [{ "date": "2024-01-01", "segments": [{ "status": "driving", "start_time": "...", "end_time": "..." }] }],
  "summary": { "total_miles": 300.5, "total_days": 1, "total_stops": 4, "cycle_remaining": 55.5 },
  "cycle_warning": false
}
```

## HOS Rules Implemented

- Max 11 hours driving per shift
- Max 14-hour on-duty window per shift
- 10 consecutive hours off-duty required between shifts
- 30-minute break after every 8 cumulative driving hours
- 70-hour/8-day rolling cycle limit
- Fuel stop every ~1,000 miles (30 minutes each)
- 1 hour for pickup (on-duty not driving)
- 1 hour for dropoff (on-duty not driving)

## Live URLs

- **Frontend**: (Deployed on Vercel)
- **Backend**: (Deployed on Railway/Render)
