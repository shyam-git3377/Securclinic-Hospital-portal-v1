# SecurClinic — Hospital Portal v1

React + Vite frontend connected to a Node.js + Express + built-in SQLite (`node:sqlite`) backend.

## Prerequisites
- **Node.js v22.5+ / v24+** (uses built-in `node:sqlite`)
- **npm**

## Running Locally

1. **Install dependencies (frontend and backend)**
   ```powershell
   npm install
   npm --prefix backend install
   ```

2. **Start the backend API server (port `5000`)**
   ```powershell
   npm run backend
   ```
   *(Or `npm run backend:dev` for auto-reload while editing.)*
   On first startup, the backend automatically creates and seeds `backend/data/securclinic.db`.

3. **Start the frontend dev server (in a second terminal)**
   ```powershell
   npm run dev
   ```
   Vite proxies `/api/*` requests directly to `http://localhost:5000`.

## Default Admin Login (Local Seeded Account)
- **Admin Name / Hospital ID:** `Rahul Admin`
- **Password:** `password123`

## Available Backend Endpoints
- `GET /api/health` — server & SQLite status
- `POST /api/auth/login` | `POST /api/auth/register` | `POST /api/auth/logout` | `GET /api/auth/me` | `POST /api/auth/forgot-password`
- `GET /api/bootstrap` — full initial portal dataset from SQLite
- `GET /api/dashboard/summary` — live counts from SQLite
- `GET/POST /api/patients`, `PUT/DELETE /api/patients/:id`
- `GET/POST /api/patient-records/:patientId`
- `GET/POST /api/doctors`, `PUT/DELETE /api/doctors/:id`, `PUT /api/doctors/:id/schedule`
- `GET/POST /api/departments`, `PUT/DELETE /api/departments/:id`
- `GET/POST /api/appointments`, `PATCH /api/appointments/:id/status`, `DELETE /api/appointments/:id`
- `GET/POST /api/users`, `PUT/DELETE /api/users/:id`, `PUT /api/users/:id/password`
- `GET/POST /api/ai-calls`
- `GET/PUT /api/hospital`
- `GET/POST /api/backups`

## Scripts
- `npm run dev` — start Vite frontend dev server
- `npm run build` — build production frontend bundle
- `npm run lint` — run Oxlint
- `npm run backend` — start Express + SQLite backend
