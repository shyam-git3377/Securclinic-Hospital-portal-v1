# SecurClinic — Python FastAPI Backend (PostgreSQL)

Pure **Python FastAPI + PostgreSQL (`psycopg2-binary`) + Uvicorn** backend (zero SQLite, zero SQLAlchemy).

## Structure
```text
backend/
├── main.py            # FastAPI routes, CORS, error formatting, Swagger docs (/docs)
├── database.py        # PostgreSQL connection, schema creation, scrypt hashing, auto-seeding
├── schemas.py         # Pydantic v2 validation models
├── seed_data.json     # Initial seed data matching the frontend mock dataset
├── requirements.txt   # Python dependencies
├── .env.example       # Template for backend/.env (never commit .env!)
└── README.md          # Setup & run guide
```

## Setup & Run (Windows PowerShell)

1. Copy `.env.example` to `.env` and fill in your PostgreSQL password:
   ```env
   DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/securclinic_db
   ```

2. *(Optional)* Install dependencies in a virtual environment:
   ```powershell
   cd backend
   pip install -r requirements.txt
   ```

3. Start FastAPI on **port `5000`**:
   ```powershell
   cd backend
   uvicorn main:app --reload --port 5000
   ```
   *(Or from project root: `npm run backend`)*

4. Verify connection:
   - Health check: `http://localhost:5000/api/health` (`"database": "postgresql"`, `"db_connected": true`)
   - Swagger UI: `http://localhost:5000/docs`

5. Default seeded login:
   - **Admin Name / Hospital ID:** `Rahul Admin`
   - **Password:** `password123`
