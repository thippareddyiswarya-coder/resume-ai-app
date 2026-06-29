"""Coding test problems + submission evaluation."""
import logging
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException

from db import get_db
from models import CodingSubmission, CodingAttempt, UserInDB
from auth import get_current_user
from services import llm
from services.coding_bank import CODING_PROBLEMS, get_problem

router = APIRouter(prefix="/coding", tags=["coding"])
logger = logging.getLogger(__name__)


@router.get("/problems")
async def list_problems():
    return CODING_PROBLEMS


@router.get("/problems/{problem_id}")
async def get_problem_detail(problem_id: str):
    p = get_problem(problem_id)
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")
    return p


@router.post("/submit", response_model=CodingAttempt)
async def submit(payload: CodingSubmission, user: UserInDB = Depends(get_current_user)):
    p = get_problem(payload.problem_id)
    if not p:
        raise HTTPException(status_code=404, detail="Problem not found")
    try:
        data = await llm.evaluate_code(p["title"], p["description"], payload.code, payload.language)
    except Exception as e:
        logger.exception("Code evaluation failed: %s", e)
        raise HTTPException(status_code=502, detail="AI evaluation failed. Please try again.")

    attempt = CodingAttempt(
        user_id=user.id,
        problem_id=p["id"],
        problem_title=p["title"],
        language=payload.language,
        code=payload.code,
        passed=int(data.get("passed", 0)),
        total=int(data.get("total", 5)),
        feedback=data.get("feedback", ""),
    )
    db = get_db()
    ad = attempt.model_dump()
    ad["created_at"] = ad["created_at"].isoformat()
    await db.coding_attempts.insert_one(ad)
    return attempt


@router.get("/attempts", response_model=list[CodingAttempt])
async def list_attempts(user: UserInDB = Depends(get_current_user)):
    db = get_db()
    cursor = db.coding_attempts.find({"user_id": user.id}, {"_id": 0}).sort("created_at", -1).limit(50)
    out = []
    async for doc in cursor:
        if isinstance(doc.get("created_at"), str):
            doc["created_at"] = datetime.fromisoformat(doc["created_at"])
        out.append(CodingAttempt(**doc))
    return out
