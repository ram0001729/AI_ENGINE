# InternshipPilot

InternshipPilot is a local-first internship discovery and application system. Phase 1 provides the candidate profile and resume foundation used by later discovery, matching, and application agents.

## Implemented in Phase 1

- Candidate profile CRUD
- Multiple resume versions per candidate
- Exactly one active resume per candidate
- FastAPI health and REST endpoints
- SQLAlchemy repository/service architecture
- SQLite for local development and PostgreSQL-compatible configuration
- Alembic migrations
- Unit and API tests

## Requirements

- Python 3.12 or newer

## Setup

```powershell
cd C:\Users\mekal\Documents\AUTOMATIC_APPLY
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

Open `http://127.0.0.1:8000/docs`.

## Frontend dashboard

```powershell
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

The dashboard connects to the FastAPI backend at `http://127.0.0.1:8000`. Set `VITE_API_URL` in `frontend/.env` to use another backend URL.

## Docker Compose

```powershell
docker compose up --build
```

Frontend: `http://127.0.0.1:5173`  
API: `http://127.0.0.1:8000/docs`

## PostgreSQL

Set `DATABASE_URL` in `.env`, for example:

```text
DATABASE_URL=postgresql+psycopg://user:password@localhost:5432/internship_pilot
```

Install a PostgreSQL driver explicitly for PostgreSQL, for example:

```powershell
python -m pip install "psycopg[binary]"
alembic upgrade head
```

## Tests

```powershell
pytest -q
```

## Resume behavior

- Each candidate can have multiple named resume versions.
- Creating or activating a resume automatically deactivates all other resumes for that candidate.
- Resume file extraction and secure file upload are reserved for later phases.

## Phase 1 API

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET/POST | `/candidate-profiles` | List/create candidate profiles |
| GET/PATCH/DELETE | `/candidate-profiles/{id}` | Manage a profile |
| GET/POST | `/candidate-profiles/{id}/resumes` | List/create resumes |
| GET/PATCH/DELETE | `/candidate-profiles/{id}/resumes/{resume_id}` | Manage one resume |
| POST | `/candidate-profiles/{id}/resumes/{resume_id}/activate` | Activate one resume |

## Unfinished features

- Job discovery and normalization
- Matching and eligibility scoring
- Resume parsing/upload storage
- Gemini/Groq generation
- LangGraph orchestration and scheduling
- Approval workflow and browser automation
- React dashboard
- Docker deployment
