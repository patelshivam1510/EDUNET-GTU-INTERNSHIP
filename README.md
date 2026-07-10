# 🗓️ BookEase – AI-Powered Smart Appointment Scheduler

> **Production-ready** appointment scheduling platform built with **Python Flask**, **IBM watsonx.ai (Granite)**, and **IBM SQLite**.

---

## 📋 Table of Contents
- [Overview](#overview)
- [Architecture](#architecture)
- [AI Features](#ai-features)
- [User Roles](#user-roles)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [IBM Cloud Setup](#ibm-cloud-setup)
- [Environment Variables](#environment-variables)
- [API Reference](#api-reference)
- [Deployment – IBM Code Engine](#deployment--ibm-code-engine)
- [Database Schema](#database-schema)
- [License](#license)

---

## Overview

BookEase is a **full-stack SaaS** appointment scheduling application that leverages IBM's Granite AI model to deliver intelligent slot recommendations, waiting time predictions, and conflict prevention across multiple service categories (hospitals, clinics, salons, government offices, colleges, universities, banks, passport offices, municipal offices).

### Key Highlights
| Feature | Technology |
|---|---|
| AI Recommendations | IBM watsonx.ai (Granite-13B) |
| Database | IBM SQLite (CouchDB) |
| Backend API | Python Flask + JWT Auth |
| Frontend | React.js 18 + Bootstrap 5 |
| Deployment | IBM Code Engine (container) |
| Notifications | Resend Email API |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                       React.js Frontend                      │
│    User Dashboard │ Provider Dashboard │ Admin Dashboard     │
└─────────────────────────────────────────────────────────────┘
                              │ REST API (JWT)
┌─────────────────────────────────────────────────────────────┐
│                    Flask REST API (server/)                   │
│                                                              │
│  auth_routes  │  appointment_routes  │  provider_routes      │
│  admin_routes │  ai_routes           │  notification_routes  │
│  feedback_routes │ category_routes                           │
└─────────────────────────────────────────────────────────────┘
         │                          │
┌────────────────┐      ┌──────────────────────┐
│  IBM SQLite  │      │   IBM watsonx.ai      │
│  (8 databases) │      │   Granite-13B model   │
└────────────────┘      └──────────────────────┘
```

---

## AI Features

All AI features use the **IBM Granite model** via watsonx.ai:

### 1. Smart Slot Recommendation
- Analyzes provider's existing appointments
- Considers user's preferred time and urgency
- Recommends the optimal slot with a **natural language explanation**
- Returns top 3 alternative slots

### 2. Waiting Time Prediction
- Predicts estimated waiting time based on current queue
- Considers average consultation duration + late arrival patterns
- Returns confidence score (0–1)

### 3. Conflict Detection
- Prevents double bookings algorithmically and via AI
- Detects overlapping appointments
- Suggests conflict-free alternative slots

### 4. Analytics Insights
- Generates plain-English business intelligence from dashboard data
- Identifies peak hours, trends, and optimization opportunities

### 5. Appointment Summaries
- Auto-generates friendly confirmation messages for every booking

### AI Agent Instructions (editable)
Go to **Admin → AI Settings** to customize:
- Agent personality and tone
- Scheduling rules (max bookings, duration, buffer time)
- Priority booking rules (emergency, elderly, disabled)
- Cancellation and late-arrival policies
- Business rules and reminder style

---

## User Roles

### 👤 Patient (User)
- Register / Login with JWT auth
- Search providers by name, category, location, rating
- Book appointments with 4-step wizard
- Get AI slot recommendations
- View upcoming & past appointments
- Cancel or reschedule appointments
- View waiting time predictions with QR code
- Submit ratings and reviews
- Manage profile and notifications

### 🏥 Service Provider
- Manage working hours, break times, working days
- Set max daily appointments and consultation fees
- Approve or reject appointment requests
- Mark appointments as completed
- View weekly/monthly calendar schedule
- Access analytics dashboard with AI insights
- Manage leave and holiday schedule

### 🔧 Administrator
- Manage all users and providers (approve/reject/deactivate)
- Manage appointment categories (dynamic)
- View global analytics dashboard
- Configure AI agent instructions
- System settings management
- Seed default data

---

## Project Structure

```
BookEase/
├── server/                        # Flask Backend
│   ├── app.py                     # Application factory
│   ├── requirements.txt           # Python dependencies
│   ├── Dockerfile                 # Container configuration
│   ├── init_db.py                 # Database initialization script
│   ├── .env.example               # Environment template
│   ├── routes/
│   │   ├── auth_routes.py         # Register, login, profile
│   │   ├── appointment_routes.py  # Full appointment CRUD + AI
│   │   ├── user_routes.py         # User dashboard, history
│   │   ├── provider_routes.py     # Provider profile, analytics
│   │   ├── admin_routes.py        # Admin management
│   │   ├── ai_routes.py           # Direct AI endpoints
│   │   ├── notification_routes.py # Notification CRUD
│   │   ├── feedback_routes.py     # Ratings and reviews
│   │   └── category_routes.py     # Category listing
│   ├── services/
│   │   ├── SQLite_service.py    # IBM SQLite wrapper
│   │   ├── watsonx_service.py     # IBM Granite AI service
│   │   └── notification_service.py# Email + in-app notifications
│   ├── middleware/
│   │   └── auth_middleware.py     # JWT validation decorators
│   ├── utils/
│   │   ├── helpers.py             # Password hashing, time utils
│   │   └── validators.py          # Input validation
│   └── deployment/
│       └── code-engine.yaml       # IBM Code Engine config
│
├── client/                        # React.js Frontend
│   ├── package.json
│   ├── public/index.html
│   └── src/
│       ├── App.js                 # Routes and auth guards
│       ├── index.js               # React entry point
│       ├── index.css              # Global styles + dark mode
│       ├── context/
│       │   └── AuthContext.js     # JWT auth state
│       ├── services/
│       │   └── api.js             # Axios service factories
│       └── components/
│           ├── Common/
│           │   ├── LandingPage.js
│           │   ├── LoginPage.js
│           │   ├── RegisterPage.js
│           │   ├── ProviderRegister.js
│           │   ├── Sidebar.js
│           │   └── Topbar.js
│           ├── User/
│           │   ├── UserLayout.js
│           │   ├── UserDashboard.js
│           │   ├── BookAppointment.js  # 4-step AI booking wizard
│           │   ├── MyAppointments.js
│           │   ├── AppointmentDetail.js
│           │   ├── ProvidersSearch.js
│           │   └── UserProfile.js
│           ├── Provider/
│           │   ├── ProviderLayout.js
│           │   ├── ProviderDashboard.js
│           │   ├── ProviderSchedule.js
│           │   ├── ProviderAnalytics.js
│           │   ├── ProviderSettings.js
│           │   └── ManageLeave.js
│           └── Admin/
│               ├── AdminLayout.js
│               ├── AdminDashboard.js
│               ├── ManageUsers.js
│               ├── ManageProviders.js
│               ├── ManageCategories.js
│               ├── AdminAppointments.js
│               ├── AISettings.js
│               └── SystemSettings.js
│
└── README.md
```

---

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- IBM Cloud account (for SQLite and watsonx.ai)

### 1. Clone and Configure Backend

```bash
cd server
cp .env.example .env
# Fill in your IBM Cloud credentials in .env
pip install -r requirements.txt
```

### 2. Initialize Database

```bash
cd server
python init_db.py
```

This creates all SQLite databases, indexes, and seeds default data including demo credentials.

### 3. Start Backend

```bash
cd server
python app.py
# API runs on http://localhost:5000
```

### 4. Start Frontend

```bash
cd client
npm install
npm start
# Frontend runs on http://localhost:3000
```

### 5. Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@demo.com | Demo@1234 |
| Patient | user@demo.com | Demo@1234 |
| Provider | provider@demo.com | Demo@1234 |

---

## IBM Cloud Setup

### IBM watsonx.ai

1. Log into [IBM Cloud](https://cloud.ibm.com)
2. Create a **Watson Machine Learning** service instance
3. Go to **watsonx.ai** → Create a project
4. Copy the **Project ID**
5. Generate an **API Key** under IAM → API Keys
6. Add to your `.env`:
   ```
   WATSONX_API_KEY=your_iam_api_key
   WATSONX_PROJECT_ID=your_project_id
   WATSONX_URL=https://us-south.ml.cloud.ibm.com
   WATSONX_MODEL_ID=ibm/granite-13b-instruct-v2
   ```

### IBM SQLite

1. In IBM Cloud, create a **SQLite** service (Standard plan recommended)
2. Go to Service Credentials → New Credential
3. Copy the `url` and `apikey` values
4. Add to your `.env`:
   ```
   SQLite_URL=https://your-instance.SQLitenosqldb.appdomain.cloud
   SQLite_APIKEY=your_SQLite_apikey
   SQLite_DB=BookEase
   ```
5. Run `python init_db.py` to create databases automatically

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `WATSONX_API_KEY` | ✅ | IBM Cloud IAM API Key |
| `WATSONX_PROJECT_ID` | ✅ | watsonx.ai Project ID |
| `WATSONX_URL` | ✅ | watsonx.ai endpoint URL |
| `WATSONX_MODEL_ID` | ✅ | Granite model ID |
| `SQLite_URL` | ✅ | SQLite service URL |
| `SQLite_APIKEY` | ✅ | SQLite IAM API key |
| `SQLite_DB` | ✅ | Default: `BookEase` |
| `JWT_SECRET` | ✅ | Random secret for JWT signing |
| `JWT_EXPIRY_HOURS` | Optional | Default: 24 |
| `RESEND_API_KEY` | Optional | For email notifications |
| `FROM_EMAIL` | Optional | Sender email address |
| `CLIENT_URL` | Optional | Frontend URL for CORS |
| `PORT` | Optional | Default: 5000 |

---

## API Reference

### Authentication
```
POST /api/auth/register          Register new user
POST /api/auth/login             Login and get JWT
GET  /api/auth/me                Get current user
PUT  /api/auth/profile           Update profile
PUT  /api/auth/change-password   Change password
POST /api/auth/register/provider Register as provider
```

### Appointments
```
POST /api/appointments/                     Book appointment
GET  /api/appointments/my                   My appointments
GET  /api/appointments/:id                  Get appointment
PUT  /api/appointments/:id/cancel           Cancel
PUT  /api/appointments/:id/reschedule       Reschedule
POST /api/appointments/recommend            AI slot recommendation
GET  /api/appointments/slots/:pid/:date     Available slots
GET  /api/appointments/:id/wait-time        Wait time prediction
PUT  /api/appointments/:id/approve          Provider: approve
PUT  /api/appointments/:id/reject           Provider: reject
PUT  /api/appointments/:id/complete         Provider: mark complete
GET  /api/appointments/provider/schedule    Provider: daily schedule
```

### Providers
```
GET  /api/providers/              Search providers
GET  /api/providers/:id           Provider detail
GET  /api/providers/me/profile    My provider profile
PUT  /api/providers/me/profile    Update provider profile
PUT  /api/providers/me/working-hours  Set working hours
PUT  /api/providers/me/break-time     Set break time
GET  /api/providers/me/analytics  Analytics dashboard
POST /api/providers/me/leave      Add leave day
GET  /api/providers/me/schedule   Weekly schedule
```

### AI
```
POST /api/ai/recommend-slot    Slot recommendation
POST /api/ai/predict-wait-time Wait time prediction
POST /api/ai/check-conflict    Conflict detection
GET  /api/ai/instructions      Get AI instructions
PUT  /api/ai/instructions      Update AI instructions (admin)
```

### Admin
```
GET  /api/admin/dashboard              Analytics dashboard
GET  /api/admin/users                  List users
PUT  /api/admin/users/:id/status       Toggle user status
GET  /api/admin/providers              List providers
PUT  /api/admin/providers/:id/approve  Approve provider
GET  /api/admin/categories             Manage categories
POST /api/admin/categories             Create category
GET  /api/admin/settings               System settings
PUT  /api/admin/settings               Update settings
PUT  /api/admin/settings/ai-instructions Update AI config
POST /api/admin/seed                   Seed default data
```

---

## Deployment – IBM Code Engine

### Build Docker Image

```bash
cd server

# Build image
docker build -t BookEase-api:latest .

# Tag for IBM Container Registry
docker tag BookEase-api:latest icr.io/YOUR_NAMESPACE/BookEase-api:latest

# Push to ICR
ibmcloud cr login
docker push icr.io/YOUR_NAMESPACE/BookEase-api:latest
```

### Deploy to Code Engine

```bash
# Login to IBM Cloud
ibmcloud login --apikey YOUR_API_KEY

# Target Code Engine project
ibmcloud ce project select --name BookEase

# Create secrets
ibmcloud ce secret create --name BookEase-secrets \
  --from-literal WATSONX_API_KEY=$WATSONX_API_KEY \
  --from-literal WATSONX_PROJECT_ID=$WATSONX_PROJECT_ID \
  --from-literal SQLite_APIKEY=$SQLite_APIKEY \
  --from-literal SQLite_URL=$SQLite_URL \
  --from-literal JWT_SECRET=$JWT_SECRET

# Deploy application
ibmcloud ce application create \
  --name BookEase-api \
  --image icr.io/YOUR_NAMESPACE/BookEase-api:latest \
  --env-from-secret BookEase-secrets \
  --port 5000 \
  --min-scale 1 \
  --max-scale 10

# Get URL
ibmcloud ce application get --name BookEase-api
```

### Deploy Frontend

```bash
cd client
npm run build

# Deploy to IBM Cloud Object Storage static hosting or any CDN
# Update REACT_APP_API_URL to your Code Engine API URL
```

---

## Database Schema

### `users` collection
```json
{
  "_id": "uuid",
  "name": "string",
  "email": "string",
  "password": "hashed",
  "role": "user|provider|admin",
  "phone": "string",
  "active": true,
  "created_at": "ISO8601"
}
```

### `providers` collection
```json
{
  "_id": "uuid",
  "user_id": "uuid",
  "name": "string",
  "category_id": "uuid",
  "specialty": "string",
  "working_hours": {"start": "09:00", "end": "17:00"},
  "break_time": {"start": "13:00", "end": "14:00"},
  "working_days": ["Monday", ...],
  "avg_duration_minutes": 30,
  "consultation_fee": 200,
  "rating": 4.7,
  "approved": true,
  "active": true
}
```

### `appointments` collection
```json
{
  "_id": "uuid",
  "user_id": "uuid",
  "provider_id": "uuid",
  "date": "YYYY-MM-DD",
  "time": "HH:MM",
  "service_type": "string",
  "status": "pending|confirmed|approved|completed|cancelled|rejected",
  "duration_minutes": 30,
  "qr_code": "string",
  "wait_time_estimate": {...},
  "is_recurring": false
}
```

---

## Security

- ✅ **JWT Authentication** – All protected routes require valid Bearer token
- ✅ **Password Hashing** – SHA-256 with per-user salt (no plaintext storage)
- ✅ **Role-Based Authorization** – user / provider / admin roles enforced on every route
- ✅ **Input Validation** – Email, password strength, date/time format validation
- ✅ **CORS** – Restricted to configured CLIENT_URL only
- ✅ **Environment Variables** – All secrets in `.env`, never in code
- ✅ **Non-root Docker** – Container runs as `appuser`

---

## License

MIT © BookEase. Built with IBM Cloud Services.
