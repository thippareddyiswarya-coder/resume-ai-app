"""Resume upload, analysis, list, detail, job match, PDF report."""
import logging
from datetime import datetime
from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from fastapi.responses import Response

from db import get_db
from models import (
    Resume, ResumeAnalysis, ResumePublic, UserInDB,
    JobMatchRequest, JobMatchResult, Notification,
)
from auth import get_current_user
from services import parser, llm
from services.pdf_report import build_ats_pdf

router = APIRouter(prefix="/resumes", tags=["resumes"])
logger = logging.getLogger(__name__)

MAX_BYTES = 5 * 1024 * 1024  # 5 MB


def _serialize_resume(r: Resume) -> dict:
    d = r.model_dump()
    d["created_at"] = d["created_at"].isoformat()
    return d


def _deserialize_resume(doc: dict) -> Resume:
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return Resume(**doc)


@router.post("/upload", response_model=Resume)
async def upload_resume(
    file: UploadFile = File(...),
    user: UserInDB = Depends(get_current_user),
):
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="File too large (max 5MB)")
    try:
        text, ftype = parser.extract_text(file.filename or "resume", data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    if len(text.strip()) < 50:
        raise HTTPException(status_code=422, detail="Could not extract resume text. Is the file scanned?")

    try:
        analysis_data = await llm.analyze_resume(text)
        analysis = ResumeAnalysis(**analysis_data)
    except Exception as e:
        logger.exception("Resume analysis failed: %s", e)
        raise HTTPException(status_code=502, detail="AI analysis failed. Please try again.")

    resume = Resume(
        user_id=user.id,
        filename=file.filename or "resume",
        file_type=ftype,
        raw_text=text,
        analysis=analysis,
    )
    db = get_db()
    await db.resumes.insert_one(_serialize_resume(resume))

    notif = Notification(
        user_id=user.id,
        title="Resume analyzed",
        body=f"Your resume '{resume.filename}' scored {analysis.ats_score}/100 on ATS.",
    )
    nd = notif.model_dump()
    nd["created_at"] = nd["created_at"].isoformat()
    await db.notifications.insert_one(nd)

    return resume


@router.get("", response_model=list[ResumePublic])
async def list_resumes(user: UserInDB = Depends(get_current_user)):
    db = get_db()
    cursor = db.resumes.find({"user_id": user.id}, {"_id": 0}).sort("created_at", -1)
    out = []
    async for doc in cursor:
        r = _deserialize_resume(doc)
        out.append(ResumePublic(
            id=r.id, filename=r.filename, file_type=r.file_type, created_at=r.created_at,
            ats_score=r.analysis.ats_score if r.analysis else None,
            extracted_skills=r.analysis.extracted_skills if r.analysis else [],
        ))
    return out


@router.get("/{resume_id}", response_model=Resume)
async def get_resume(resume_id: str, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    doc = await db.resumes.find_one({"id": resume_id, "user_id": user.id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")
    return _deserialize_resume(doc)


@router.delete("/{resume_id}", status_code=204)
async def delete_resume(resume_id: str, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    res = await db.resumes.delete_one({"id": resume_id, "user_id": user.id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Resume not found")
    return Response(status_code=204)


@router.get("/{resume_id}/report")
async def download_report(resume_id: str, user: UserInDB = Depends(get_current_user)):
    db = get_db()
    doc = await db.resumes.find_one({"id": resume_id, "user_id": user.id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")
    resume = _deserialize_resume(doc)
    if not resume.analysis:
        raise HTTPException(status_code=400, detail="Resume has no analysis yet")
    pdf_bytes = build_ats_pdf(
        candidate_name=user.full_name,
        filename=resume.filename,
        analysis=resume.analysis.model_dump(),
    )
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="ATS-Report-{resume.id[:8]}.pdf"'},
    )


@router.post("/{resume_id}/match", response_model=JobMatchResult)
async def match_job(
    resume_id: str,
    payload: JobMatchRequest,
    user: UserInDB = Depends(get_current_user),
):
    db = get_db()
    doc = await db.resumes.find_one({"id": resume_id, "user_id": user.id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Resume not found")
    resume = _deserialize_resume(doc)

    try:
        result_data = await llm.match_job(resume.raw_text, payload.job_description)
    except Exception as e:
        logger.exception("Job match failed: %s", e)
        raise HTTPException(status_code=502, detail="AI match failed. Please try again.")

    result = JobMatchResult(
        user_id=user.id,
        resume_id=resume.id,
        job_description=payload.job_description,
        **result_data,
    )
    rd = result.model_dump()
    rd["created_at"] = rd["created_at"].isoformat()
    await db.job_matches.insert_one(rd)
    return result


@router.get("/matches/history", response_model=list[JobMatchResult])
async def match_history(user: UserInDB = Depends(get_current_user)):
    db = get_db()
    cursor = db.job_matches.find({"user_id": user.id}, {"_id": 0}).sort("created_at", -1).limit(50)
    out = []
    async for doc in cursor:
        if isinstance(doc.get("created_at"), str):
            doc["created_at"] = datetime.fromisoformat(doc["created_at"])
        out.append(JobMatchResult(**doc))
    return out
