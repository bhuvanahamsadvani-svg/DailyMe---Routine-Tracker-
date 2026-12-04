# DailyMe – Full-Stack Personal Self-Development & Routine Tracker

**Tagline:** *"Build better days, one routine at a time."*

DailyMe is a full-stack routine management, personal growth analytics, goal tracking, and daily reflection web application built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express.js + MongoDB + Mongoose** on the backend.

---

## Project Structure

```text
DailyMe/
├── src/                      # React + Vite frontend
│   ├── components/           # Reusable UI components
│   ├── context/              # AuthContext & DailyMeContext
│   ├── data/                 # Categories, weekdays & quotes
│   ├── pages/                # Login, Signup, Dashboard, Routines, Reports, Goals, Journal, Settings
│   └── services/             # Centralized API client & analytics calculations
├── backend/                  # Express.js + MongoDB backend
│   ├── src/
│   │   ├── config/db.js      # Mongoose connection
│   │   ├── models/           # User, Routine, Journal schemas
│   │   ├── controllers/      # authController, routineController, journalController
│   │   ├── middleware/       # JWT authMiddleware (protect)
│   │   ├── routes/           # auth, routines, journal routers
│   │   └── server.js         # Express app entry point
│   ├── .env                  # Local environment variables (gitignored)
│   ├── .env.example          # Environment variable template
│   └── package.json
└── README.md
```

---

## Running the Project Locally (Two Separate Terminals)

### Terminal 1 — Backend (Express + MongoDB)
1. Ensure MongoDB is running locally (`mongodb://127.0.0.1:27017/dailyme`).
2. Configure `backend/.env` (copy from `backend/.env.example`):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/dailyme
   JWT_SECRET=your_long_random_secret
   JWT_EXPIRES_IN=1d
   CLIENT_URL=http://localhost:5173
   ```
3. Install dependencies and start the backend:
   ```powershell
   cd backend
   npm install
   npm run dev
   ```
   Backend runs at `http://localhost:5000`.

### Terminal 2 — Frontend (React + Vite)
From the project root:
```powershell
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

---

## Postman Testing Guide

Base URL: `http://localhost:5000`

### 1. Health Check
- `GET /api/health` → Expect `200 OK`

### 2. Authentication
- **Signup**: `POST /api/auth/signup`
  - Body (raw JSON):
    ```json
    {
      "name": "Aarav Mehta",
      "email": "aarav@dailyme.app",
      "password": "password123"
    }
    ```
  - Expect `201 Created`
- **Login**: `POST /api/auth/login`
  - Body (raw JSON):
    ```json
    {
      "email": "aarav@dailyme.app",
      "password": "password123"
    }
    ```
  - Expect `200 OK` and copy the returned `token`.
- **Current User (Protected)**: `GET /api/auth/me`
  - Header: `Authorization: Bearer <YOUR_JWT_TOKEN>`
  - Expect `200 OK`

### 3. Routines (All Protected — Require `Authorization: Bearer <TOKEN>`)
- **Get Routines**: `GET /api/routines` → `200 OK`
- **Create Routine**: `POST /api/routines`
  ```json
  {
    "title": "Morning Hydration",
    "description": "500ml water before breakfast",
    "category": "Health",
    "targetTime": "07:00",
    "frequency": "DAILY",
    "weekdays": ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
  }
  ```
- **Update Routine / Completion Status**: `PUT /api/routines/<ROUTINE_ID>`
  ```json
  {
    "status": "COMPLETED",
    "dateKey": "2026-12-01"
  }
  ```
- **Delete Routine**: `DELETE /api/routines/<ROUTINE_ID>` → `200 OK`

### 4. Journal (All Protected — Require `Authorization: Bearer <TOKEN>`)
- **Get Journal Entries**: `GET /api/journal` → `200 OK`
- **Create Entry**: `POST /api/journal`
  ```json
  {
    "date": "2026-12-01",
    "title": "Focused Morning",
    "mood": "Focused",
    "content": "Completed my morning routine and deep work session.",
    "gratitude": "Quiet morning hours"
  }
  ```
- **Update Entry**: `PUT /api/journal/<ENTRY_ID>`
  ```json
  {
    "title": "Focused & Calm Day",
    "mood": "Calm"
  }
  ```
- **Delete Entry**: `DELETE /api/journal/<ENTRY_ID>` → `200 OK`
