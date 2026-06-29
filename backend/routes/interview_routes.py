"""AI interview questions + mock interview answer evaluation."""
import logging
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException

from db import get_db
from models import (
    InterviewRequest, InterviewSession, InterviewQuestion,
    MockAnswerRequest, MockAnswerFeedback, UserInDB,
)
from auth import get_current_user
from services import llm

router = APIRouter(prefix="/interview", tags=["interview"])
logger = logging.getLogger(__name__)


@router.post("/generate", response_model=InterviewSession)
async def generate(payload: InterviewRequest, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    resume_text = None
    if payload.resume_id:
        doc = await db.resumes.find_one(
            {"id": payload.resume_id, "user_id": user.id}, {"_id": 0, "raw_text": 1}
        )
        if doc:
            resume_text = doc.get("raw_text")

    try:
        data = await llm.generate_questions(
            payload.role, payload.seniority, payload.focus, payload.num_questions, resume_text
        )
    except Exception as e:
        logger.exception("Interview generation failed: %s", e)
        raise HTTPException(status_code=502, detail="AI question generation failed. Please try again.")

    questions = [InterviewQuestion(**q) for q in data.get("questions", [])]
    if not questions:
        raise HTTPException(status_code=502, detail="No questions returned by AI")

    session = InterviewSession(
        user_id=user.id,
        role=payload.role,
        seniority=payload.seniority,
        focus=payload.focus,
        questions=questions,
    )
    sd = session.model_dump()
    sd["created_at"] = sd["created_at"].isoformat()
    await db.interview_sessions.insert_one(sd)
    return session


@router.get("/sessions", response_model=list[InterviewSession])
async def list_sessions(user: UserInDB = Depends(get_current_user)):
    db = get_db()
    cursor = db.interview_sessions.find({"user_id": user.id}, {"_id": 0}).sort("created_at", -1).limit(50)
    out = []
    async for doc in cursor:
        if isinstance(doc.get("created_at"), str):
            doc["created_at"] = datetime.fromisoformat(doc["created_at"])
        out.append(InterviewSession(**doc))
    return out


@router.get("/sessions/{session_id}", response_model=InterviewSession)
async def get_session(session_id: str, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    doc = await db.interview_sessions.find_one({"id": session_id, "user_id": user.id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return InterviewSession(**doc)


@router.post("/evaluate", response_model=MockAnswerFeedback)
async def evaluate(payload: MockAnswerRequest, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    doc = await db.interview_sessions.find_one(
        {"id": payload.session_id, "user_id": user.id}, {"_id": 0}
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Session not found")
    if payload.question_index >= len(doc["questions"]):
        raise HTTPException(status_code=400, detail="Invalid question index")
    q = doc["questions"][payload.question_index]
    try:
        data = await llm.evaluate_answer(q["question"], q["ideal_answer"], payload.user_answer)
    except Exception as e:
        logger.exception("Answer evaluation failed: %s", e)
        raise HTTPException(status_code=502, detail="AI evaluation failed. Please try again.")
    return MockAnswerFeedback(**data)
