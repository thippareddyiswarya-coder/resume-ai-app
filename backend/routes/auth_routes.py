"""Auth: register, login, me."""
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, Depends, status

from db import get_db
from models import UserCreate, UserLogin, UserInDB, TokenResponse, ProfileUpdate, UserPublic
from auth import (
    hash_password, verify_password, create_access_token,
    get_current_user, to_public,
)

router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger(__name__)


def _serialize(user: UserInDB) -> dict:
    doc = user.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    return doc


@router.post("/register", response_model=TokenResponse, status_code=201)
async def register(payload: UserCreate):
    db = get_db()
    existing = await db.users.find_one({"email": payload.email.lower()})
    if existing:
        raise HTTPException(status_code=409, detail="Email already registered")

    user = UserInDB(
        email=payload.email.lower(),
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
    )
    await db.users.insert_one(_serialize(user))
    token = create_access_token(user.id, user.role)
    return TokenResponse(access_token=token, user=to_public(user))


@router.post("/login", response_model=TokenResponse)
async def login(payload: UserLogin):
    db = get_db()
    doc = await db.users.find_one({"email": payload.email.lower()}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    user = UserInDB(**doc)
    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(user.id, user.role)
    return TokenResponse(access_token=token, user=to_public(user))


@router.get("/me", response_model=UserPublic)
async def me(user: UserInDB = Depends(get_current_user)):
    return to_public(user)


@router.patch("/me", response_model=UserPublic)
async def update_me(payload: ProfileUpdate, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump(exclude_none=True).items()}
    if updates:
        await db.users.update_one({"id": user.id}, {"$set": updates})
    doc = await db.users.find_one({"id": user.id}, {"_id": 0})
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return to_public(UserInDB(**doc))
