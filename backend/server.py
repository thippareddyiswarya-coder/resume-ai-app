"""AI Resume Analyzer & Interview Prep — FastAPI entrypoint."""
import logging
import os
import sys
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, APIRouter, Request
from fastapi.responses import JSONResponse
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
sys.path.insert(0, str(ROOT_DIR))
load_dotenv(ROOT_DIR / ".env")

from db import init_indexes, get_db  # noqa: E402
from auth import hash_password  # noqa: E402
from routes.auth_routes import router as auth_router  # noqa: E402
from routes.resume_routes import router as resume_router  # noqa: E402
from routes.interview_routes import router as interview_router  # noqa: E402
from routes.coding_routes import router as coding_router  # noqa: E402
from routes.dashboard_routes import router as dashboard_router  # noqa: E402
from routes.admin_routes import router as admin_router  # noqa: E402

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("resume-ai")

app = FastAPI(title="AI Resume Analyzer & Interview Prep", version="1.0.0")

api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"name": "AI Resume Analyzer & Interview Prep", "status": "ok"}


@api_router.get("/health")
async def health():
    return {"status": "healthy"}


api_router.include_router(auth_router)
api_router.include_router(resume_router)
api_router.include_router(interview_router)
api_router.include_router(coding_router)
api_router.include_router(dashboard_router)
api_router.include_router(admin_router)

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(Exception)
async def unhandled_exception(request: Request, exc: Exception):
    logger.exception("Unhandled error on %s: %s", request.url.path, exc)
    return JSONResponse(status_code=500, content={"detail": "Internal server error"})


@app.on_event("startup")
async def on_startup():
    await init_indexes()
    await _seed_admin()
    logger.info("AI Resume Analyzer backend ready")


async def _seed_admin():
    """Idempotently seed an admin account from env (admin@resumeai.com / Admin@12345)."""
    db = get_db()
    email = os.environ.get("ADMIN_EMAIL", "admin@resumeai.com").lower()
    password = os.environ.get("ADMIN_PASSWORD", "Admin@12345")
    existing = await db.users.find_one({"email": email})
    if existing:
        if existing.get("role") != "admin":
            await db.users.update_one({"email": email}, {"$set": {"role": "admin"}})
        return
    from models import UserInDB
    user = UserInDB(
        email=email,
        full_name="Platform Admin",
        password_hash=hash_password(password),
        role="admin",
    )
    doc = user.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.users.insert_one(doc)
    logger.info("Seeded admin user %s", email)
