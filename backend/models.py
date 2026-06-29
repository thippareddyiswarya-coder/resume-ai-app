"""Pydantic domain models. Storage in MongoDB with string ids (uuid4)."""
from __future__ import annotations
import uuid
from datetime import datetime, timezone
from typing import Optional, List, Literal, Dict, Any
from pydantic import BaseModel, EmailStr, Field, ConfigDict


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> datetime:
    return datetime.now(timezone.utc)


# ---------- Auth / User ----------
class UserBase(BaseModel):
    email: EmailStr
    full_name: str


class UserCreate(UserBase):
    password: str = Field(min_length=6, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserPublic(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str
    role: Literal["user", "admin"] = "user"
    created_at: datetime
    bio: Optional[str] = None
    target_role: Optional[str] = None


class UserInDB(UserBase):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    password_hash: str
    role: Literal["user", "admin"] = "user"
    created_at: datetime = Field(default_factory=_now)
    bio: Optional[str] = None
    target_role: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserPublic


class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    target_role: Optional[str] = None


# ---------- Resume ----------
class ResumeAnalysis(BaseModel):
    ats_score: int = Field(ge=0, le=100)
    score_breakdown: Dict[str, int] = Field(default_factory=dict)
    strengths: List[str] = Field(default_factory=list)
    weaknesses: List[str] = Field(default_factory=list)
    suggestions: List[str] = Field(default_factory=list)
    extracted_skills: List[str] = Field(default_factory=list)
    summary: str = ""


class Resume(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    user_id: str
    filename: str
    file_type: Literal["pdf", "docx"]
    raw_text: str
    analysis: Optional[ResumeAnalysis] = None
    created_at: datetime = Field(default_factory=_now)


class ResumePublic(BaseModel):
    id: str
    filename: str
    file_type: str
    created_at: datetime
    ats_score: Optional[int] = None
    extracted_skills: List[str] = Field(default_factory=list)


# ---------- Job Match ----------
class JobMatchRequest(BaseModel):
    resume_id: str
    job_description: str = Field(min_length=20)


class JobMatchResult(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    user_id: str
    resume_id: str
    job_description: str
    match_score: int = Field(ge=0, le=100)
    matched_skills: List[str] = Field(default_factory=list)
    missing_skills: List[str] = Field(default_factory=list)
    recommendations: List[str] = Field(default_factory=list)
    summary: str = ""
    created_at: datetime = Field(default_factory=_now)


# ---------- Interview ----------
class InterviewRequest(BaseModel):
    resume_id: Optional[str] = None
    role: str
    seniority: Literal["junior", "mid", "senior"] = "mid"
    focus: Literal["behavioral", "technical", "mixed"] = "mixed"
    num_questions: int = Field(default=8, ge=3, le=15)


class InterviewQuestion(BaseModel):
    question: str
    category: str
    ideal_answer: str
    tips: List[str] = Field(default_factory=list)


class InterviewSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    user_id: str
    role: str
    seniority: str
    focus: str
    questions: List[InterviewQuestion]
    created_at: datetime = Field(default_factory=_now)


class MockAnswerRequest(BaseModel):
    session_id: str
    question_index: int
    user_answer: str


class MockAnswerFeedback(BaseModel):
    score: int = Field(ge=0, le=10)
    feedback: str
    improvements: List[str] = Field(default_factory=list)


# ---------- Coding Test ----------
class CodingProblem(BaseModel):
    id: str
    title: str
    difficulty: Literal["easy", "medium", "hard"]
    description: str
    starter_code: str
    test_cases: List[Dict[str, Any]]
    topic: str


class CodingSubmission(BaseModel):
    problem_id: str
    code: str
    language: Literal["python", "javascript"] = "python"


class CodingAttempt(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    user_id: str
    problem_id: str
    problem_title: str
    language: str
    code: str
    passed: int
    total: int
    feedback: str = ""
    created_at: datetime = Field(default_factory=_now)


# ---------- Notifications ----------
class Notification(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    user_id: str
    title: str
    body: str
    read: bool = False
    created_at: datetime = Field(default_factory=_now)
