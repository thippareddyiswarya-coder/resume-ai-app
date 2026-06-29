# Resume/AI — AI Resume Analyzer & Interview Prep Platform

A production-grade career toolkit for job seekers: upload a resume, get an ATS audit, match it against job descriptions, rehearse interviews with an AI, and solve coding problems — all in one place.

## Tech Stack

| Layer        | Tech |
| ------------ | ---- |
| Backend      | **FastAPI**, Pydantic v2, Motor (async MongoDB), JWT, bcrypt |
| AI           | **Google Gemini 3 Flash** via `emergentintegrations` (Universal LLM Key) |
| Database     | **MongoDB** (env-driven, easily swappable) |
| Frontend     | **React 19**, React Router, Tailwind CSS, Shadcn-style primitives, Recharts |
| Auth         | JWT (HS256) + role-based access (`user` / `admin`) |
| PDF reports  | ReportLab |
| Parsing      | pypdf · python-docx |
| Container    | Docker + Docker Compose |
| Tests        | Pytest + httpx |

> The original spec asked for PostgreSQL + SQLAlchemy. To remain runtime-portable on the Emergent platform, persistence is implemented on **MongoDB** with the same modular clean-architecture boundaries. Swapping to Postgres only requires replacing `db.py` and the storage helpers in each route module.

## Features

- 🔐 **JWT Auth** — register, login, role-based (admin / user). Admin is auto-seeded on first boot.
- 📄 **Resume upload** (PDF / DOCX) with drag-and-drop UI and text extraction.
- 🎯 **ATS score** with category breakdown (formatting, keywords, impact, …).
- 🧠 **AI suggestions, strengths, weaknesses, extracted skills**.
- 🧮 **Job Description match** with matched / missing skill visualization.
- 🎤 **AI Interview Generator** — tailored questions with model answers & tips.
- 🥋 **Mock Interview** mode with AI rubric-scored answer feedback.
- 💻 **Coding test module** — 6 curated problems, AI-evaluated submissions.
- 📊 **Dashboard analytics** — ATS trend, top skills, 7-day activity.
- 🛡️ **Admin panel** — user management, role changes, platform stats.
- 📥 **PDF ATS Report** download (ReportLab).
- 🔔 In-app notifications for analyzed resumes.

## Folder Structure

```
/app
├── backend/
│   ├── server.py              # FastAPI entrypoint (CORS, exception handlers, router)
│   ├── auth.py                # JWT + bcrypt + dependencies
│   ├── db.py                  # Motor client + index init
│   ├── models.py              # Pydantic v2 domain models
│   ├── services/
│   │   ├── parser.py          # PDF / DOCX text extraction
│   │   ├── llm.py             # Gemini integration (analysis, match, interview, code-eval)
│   │   ├── pdf_report.py      # ATS PDF report (ReportLab)
│   │   └── coding_bank.py     # Static coding problems
│   ├── routes/
│   │   ├── auth_routes.py
│   │   ├── resume_routes.py
│   │   ├── interview_routes.py
│   │   ├── coding_routes.py
│   │   ├── dashboard_routes.py
│   │   └── admin_routes.py
│   ├── tests/
│   │   └── test_api.py        # pytest smoke suite
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── index.css          # Cabinet Grotesk + IBM Plex Mono, brutalist theme
│   │   ├── contexts/AuthContext.js
│   │   ├── components/{Layout, ProtectedRoute}.jsx
│   │   ├── lib/api.js         # Axios instance + JWT
│   │   └── pages/
│   │       ├── Landing.jsx
│   │       ├── Login.jsx · Register.jsx
│   │       ├── Dashboard.jsx · Analytics.jsx
│   │       ├── Resumes.jsx · ResumeDetail.jsx
│   │       ├── JobMatch.jsx
│   │       ├── Interview.jsx · MockInterview.jsx
│   │       ├── CodingTest.jsx · CodingProblem.jsx
│   │       ├── Profile.jsx
│   │       └── Admin.jsx
│   ├── tailwind.config.js
│   ├── package.json
│   └── Dockerfile
└── docker-compose.yml
```

## Installation

### Local dev (already configured in Emergent pod)

Backend and frontend are managed by supervisor and start automatically:
```bash
sudo supervisorctl status
# backend RUNNING, frontend RUNNING
```

### Manual dev

```bash
# 1. MongoDB
docker run -d -p 27017:27017 --name mongo mongo:7

# 2. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn server:app --reload --port 8001

# 3. Frontend
cd ../frontend
yarn install
yarn start
```

### Docker Compose

```bash
docker-compose up --build
```

App will be at:
- Frontend: <http://localhost:3000>
- Backend:  <http://localhost:8001/api>
- Mongo:    `mongodb://localhost:27017`

## Environment Variables

`backend/.env`:
```
MONGO_URL=mongodb://localhost:27017
DB_NAME=test_database
CORS_ORIGINS=*
EMERGENT_LLM_KEY=sk-emergent-...
JWT_SECRET=change-me-in-production
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=10080
ADMIN_EMAIL=admin@resumeai.com
ADMIN_PASSWORD=Admin@12345
```

`frontend/.env`:
```
REACT_APP_BACKEND_URL=https://your-host
```

## Seeded Admin

On first boot the backend seeds:
- **Email**: `admin@resumeai.com`
- **Password**: `Admin@12345`

## API Documentation

Interactive Swagger UI at `/docs`, ReDoc at `/redoc`.

### Auth
- `POST /api/auth/register` — `{ email, full_name, password }` → `{ access_token, user }`
- `POST /api/auth/login` — `{ email, password }` → `{ access_token, user }`
- `GET /api/auth/me`
- `PATCH /api/auth/me` — `{ full_name?, bio?, target_role? }`

### Resumes
- `POST /api/resumes/upload` — multipart `file=` (pdf/docx) → analyzed Resume
- `GET /api/resumes` — list
- `GET /api/resumes/{id}` — detail
- `DELETE /api/resumes/{id}`
- `GET /api/resumes/{id}/report` — download PDF ATS report
- `POST /api/resumes/{id}/match` — `{ resume_id, job_description }` → match result
- `GET /api/resumes/matches/history`

### Interview
- `POST /api/interview/generate` — `{ resume_id?, role, seniority, focus, num_questions }`
- `GET /api/interview/sessions` · `GET /api/interview/sessions/{id}`
- `POST /api/interview/evaluate` — `{ session_id, question_index, user_answer }`

### Coding
- `GET /api/coding/problems` · `GET /api/coding/problems/{id}`
- `POST /api/coding/submit` — `{ problem_id, code, language }`
- `GET /api/coding/attempts`

### Dashboard
- `GET /api/dashboard/summary`
- `GET /api/dashboard/notifications`
- `POST /api/dashboard/notifications/{id}/read`

### Admin
- `GET /api/admin/stats`
- `GET /api/admin/users`
- `PATCH /api/admin/users/{id}/role?role=admin|user`
- `DELETE /api/admin/users/{id}`

## Testing

```bash
cd backend
pytest -q
```

A live backend is required at `http://localhost:8001/api` (override with `API_BASE`).

## Notes on AI

All AI calls go through `services/llm.py` which uses `emergentintegrations.LlmChat` with `gemini-3-flash-preview`. The system prompt forces strict JSON output and `_parse_json()` is defensive against code fences.

## License

MIT
