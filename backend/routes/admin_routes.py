"""Admin-only endpoints."""
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException

from db import get_db
from auth import require_admin
from models import UserPublic, UserInDB

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/stats")
async def stats(_: UserInDB = Depends(require_admin)):
    db = get_db()
    users = await db.users.count_documents({})
    resumes = await db.resumes.count_documents({})
    matches = await db.job_matches.count_documents({})
    sessions = await db.interview_sessions.count_documents({})
    attempts = await db.coding_attempts.count_documents({})

    # Avg ATS score across all resumes
    scores = []
    async for doc in db.resumes.find({"analysis": {"$ne": None}}, {"_id": 0, "analysis.ats_score": 1}):
        a = doc.get("analysis") or {}
        if "ats_score" in a:
            scores.append(a["ats_score"])
    avg = sum(scores) / len(scores) if scores else 0

    return {
        "totals": {
            "users": users,
            "resumes": resumes,
            "matches": matches,
            "interviews": sessions,
            "coding_attempts": attempts,
        },
        "platform_avg_ats_score": round(avg, 1),
    }


@router.get("/users", response_model=list[UserPublic])
async def list_users(_: UserInDB = Depends(require_admin)):
    db = get_db()
    out = []
    async for doc in db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", -1).limit(200):
        if isinstance(doc.get("created_at"), str):
            doc["created_at"] = datetime.fromisoformat(doc["created_at"])
        out.append(UserPublic(**doc))
    return out


@router.patch("/users/{user_id}/role")
async def update_role(user_id: str, role: str, _: UserInDB = Depends(require_admin)):
    if role not in ("user", "admin"):
        raise HTTPException(status_code=400, detail="Invalid role")
    db = get_db()
    res = await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"ok": True}


@router.delete("/users/{user_id}", status_code=204)
async def delete_user(user_id: str, _: UserInDB = Depends(require_admin)):
    db = get_db()
    res = await db.users.delete_one({"id": user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    # Cleanup user-owned data
    await db.resumes.delete_many({"user_id": user_id})
    await db.job_matches.delete_many({"user_id": user_id})
    await db.interview_sessions.delete_many({"user_id": user_id})
    await db.coding_attempts.delete_many({"user_id": user_id})
    await db.notifications.delete_many({"user_id": user_id})
    return None
