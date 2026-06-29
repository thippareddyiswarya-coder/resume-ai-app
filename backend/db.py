"""MongoDB client singleton."""
import os
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).parent / ".env")

_client: AsyncIOMotorClient | None = None
_db = None


def get_client() -> AsyncIOMotorClient:
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(os.environ["MONGO_URL"])
    return _client


def get_db():
    global _db
    if _db is None:
        _db = get_client()[os.environ["DB_NAME"]]
    return _db


async def init_indexes():
    db = get_db()
    await db.users.create_index("email", unique=True)
    await db.resumes.create_index([("user_id", 1), ("created_at", -1)])
    await db.job_matches.create_index([("user_id", 1), ("created_at", -1)])
    await db.interview_sessions.create_index([("user_id", 1), ("created_at", -1)])
    await db.coding_attempts.create_index([("user_id", 1), ("created_at", -1)])
    await db.notifications.create_index([("user_id", 1), ("created_at", -1)])
