"""User dashboard analytics + notifications."""
from datetime import datetime, timedelta, timezone
from collections import defaultdict
from fastapi import APIRouter, Depends

from db import get_db
from models import UserInDB, Notification
from auth import get_current_user

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/summary")
async def summary(user: UserInDB = Depends(get_current_user)):
    db = get_db()
    resumes = await db.resumes.count_documents({"user_id": user.id})
    matches = await db.job_matches.count_documents({"user_id": user.id})
    sessions = await db.interview_sessions.count_documents({"user_id": user.id})
    attempts = await db.coding_attempts.count_documents({"user_id": user.id})

    # Latest ATS scores (last 10)
    score_series = []
    cursor = db.resumes.find(
        {"user_id": user.id, "analysis": {"$ne": None}}, {"_id": 0}
    ).sort("created_at", -1).limit(10)
    async for doc in cursor:
        a = doc.get("analysis") or {}
        score_series.append({
            "filename": doc["filename"],
            "score": a.get("ats_score", 0),
            "date": doc["created_at"],
        })
    score_series.reverse()

    # Skill frequency from latest resume
    skill_counts: dict[str, int] = defaultdict(int)
    cursor2 = db.resumes.find({"user_id": user.id, "analysis": {"$ne": None}}, {"_id": 0}).limit(20)
    async for doc in cursor2:
        for s in (doc.get("analysis") or {}).get("extracted_skills", []) or []:
            skill_counts[s] += 1
    top_skills = sorted(skill_counts.items(), key=lambda x: -x[1])[:10]

    # Activity in last 7 days
    since = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    activity_day = defaultdict(int)
    for coll in ["resumes", "job_matches", "interview_sessions", "coding_attempts"]:
        async for doc in db[coll].find(
            {"user_id": user.id, "created_at": {"$gte": since}}, {"_id": 0, "created_at": 1}
        ):
            d = doc["created_at"][:10] if isinstance(doc["created_at"], str) else doc["created_at"].isoformat()[:10]
            activity_day[d] += 1
    activity = sorted([{"date": d, "count": c} for d, c in activity_day.items()], key=lambda x: x["date"])

    avg_score = sum(s["score"] for s in score_series) / len(score_series) if score_series else 0

    return {
        "counts": {
            "resumes": resumes,
            "matches": matches,
            "interviews": sessions,
            "coding_attempts": attempts,
        },
        "avg_ats_score": round(avg_score, 1),
        "score_series": score_series,
        "top_skills": [{"skill": k, "count": v} for k, v in top_skills],
        "activity": activity,
    }


@router.get("/notifications", response_model=list[Notification])
async def notifications(user: UserInDB = Depends(get_current_user)):
    db = get_db()
    cursor = db.notifications.find({"user_id": user.id}, {"_id": 0}).sort("created_at", -1).limit(30)
    out = []
    async for doc in cursor:
        if isinstance(doc.get("created_at"), str):
            doc["created_at"] = datetime.fromisoformat(doc["created_at"])
        out.append(Notification(**doc))
    return out


@router.post("/notifications/{notif_id}/read")
async def mark_read(notif_id: str, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    await db.notifications.update_one(
        {"id": notif_id, "user_id": user.id}, {"$set": {"read": True}}
    )
    return {"ok": True}
