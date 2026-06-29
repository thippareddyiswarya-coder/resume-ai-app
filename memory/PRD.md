# Resume/AI — Product Requirements

## Original problem statement
Build a production-level AI Resume Analyzer & Interview Prep platform with:
**Backend**: FastAPI · JWT auth · role-based access (admin/user) · Pydantic · clean modular architecture · exception handling · logging · DI · env-driven config · Docker · REST · Pytest.  
**Frontend**: React · Tailwind · responsive · modern dashboard · charts · auth pages.  
**Features**: register/login, JWT, resume upload (PDF/DOCX), resume parsing, ATS score, AI suggestions, JD matching, missing skills, AI interview questions, mock interview, coding test module, dashboard analytics, admin panel, email notifications, profile, PDF report download.

> **Deviation from spec**: original asked for PostgreSQL + SQLAlchemy. Implemented on **MongoDB + Motor** for runtime portability; clean architecture means the storage layer is isolated to `db.py` + a single helper per route.

## User personas
- **Job seeker (default user)** — uploads resumes, runs analyses, rehearses interviews.
- **Admin (platform owner)** — moderates users, watches platform-wide metrics.

## Architecture
```
React (Tailwind, Recharts, Phosphor, Sonner, brutalist theme)
  ↓ axios w/ JWT
FastAPI (/api/*, CORS, exception handler, modular routers)
  → services/llm.py     → emergentintegrations → Gemini 3 Flash
  → services/parser.py  → pypdf · python-docx
  → services/pdf_report → reportlab
  → MongoDB (motor)
```

## What's been implemented (2026-02-29 — v1.0.0)
**Backend** (`/app/backend/`)
- JWT auth with bcrypt, role-based dependency (`require_admin`)
- Admin auto-seeding on startup (`admin@resumeai.com / Admin@12345`)
- Routers: auth · resumes · interview · coding · dashboard · admin (each in its own file under `routes/`)
- Services: parser, llm (5 AI tasks), pdf_report, coding_bank (6 problems)
- Pydantic v2 models with uuid PKs, ISO-string datetime persistence
- Pytest suite (32 tests, 100% passing) at `tests/test_api.py` + auto-generated `tests/backend_test.py`
- Docker + docker-compose with mongo

**Frontend** (`/app/frontend/`)
- Pages: Landing · Login · Register · Dashboard · Resumes · ResumeDetail · JobMatch · Interview · MockInterview · CodingTest · CodingProblem · Analytics · Profile · Admin
- Brutalist Swiss design system (Cabinet Grotesk + IBM Plex Mono, sharp borders, no rounded corners, monochrome + 3 accent colors)
- Protected routes + admin-only routes
- Drag-and-drop PDF/DOCX upload
- PDF report download via fetch + blob URL
- Recharts visualizations (ATS trend, skills bars, activity)
- All interactive elements carry `data-testid`

**Integrations**
- Google Gemini 3 Flash via Emergent Universal LLM Key — analyze_resume · match_job · generate_questions · evaluate_answer · evaluate_code

## Test credentials
- Admin: `admin@resumeai.com` / `Admin@12345` (auto-seeded)
- Users created on the fly via `/api/auth/register`

## Prioritized backlog (post-MVP)

### P1
- [ ] Email notifications (SendGrid or Resend) — currently in-app only
- [ ] Cloudinary file storage for raw resume files (so users can re-download originals)
- [ ] Cleaner empty-state for dashboard notifications (testing agent cosmetic note)
- [ ] Streaming AI responses for mock-interview feedback (SSE)

### P2
- [ ] Resume versioning + diff view across uploads
- [ ] Camera/microphone capture for mock interview (record + replay)
- [ ] Real code sandbox execution (Judge0 / Piston) for coding tests
- [ ] Multi-language support for JD match
- [ ] Stripe-powered Pro tier (unlimited analyses, priority AI)

### P3
- [ ] Public profile / shareable resume score badge
- [ ] Browser extension to scrape JD from LinkedIn / Indeed
- [ ] Team / recruiter view

## Last verified
- 2026-02-29: testing_agent_v3 — 32/32 backend tests pass, all frontend critical flows pass.
