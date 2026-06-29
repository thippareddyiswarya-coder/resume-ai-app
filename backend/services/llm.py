"""Gemini LLM service via emergentintegrations.

All prompts request strict JSON output and we parse defensively. We use
non-streaming `send_message` because every route here needs a complete
structured response — not user-facing chat tokens.
"""
import os
import json
import logging
import re
import uuid
from typing import Any

from emergentintegrations.llm.chat import LlmChat, UserMessage

logger = logging.getLogger(__name__)

EMERGENT_KEY = os.environ.get("EMERGENT_LLM_KEY", "")
MODEL_PROVIDER = "gemini"
MODEL_NAME = "gemini-3-flash-preview"

_SYSTEM = (
    "You are an elite career coach and ATS expert with 20+ years of experience "
    "reviewing resumes for FAANG companies. You return STRICT, valid JSON only — "
    "no markdown fences, no preamble, no explanation outside the JSON object."
)


def _new_chat(session_id: str) -> LlmChat:
    return LlmChat(
        api_key=EMERGENT_KEY,
        session_id=session_id,
        system_message=_SYSTEM,
    ).with_model(MODEL_PROVIDER, MODEL_NAME)


def _parse_json(raw: str) -> dict:
    """Be forgiving: strip code fences and extract the first JSON object."""
    if not raw:
        raise ValueError("Empty LLM response")
    cleaned = raw.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        match = re.search(r"\{[\s\S]*\}", cleaned)
        if not match:
            raise
        return json.loads(match.group(0))


async def _ask(prompt: str) -> dict:
    chat = _new_chat(f"task-{uuid.uuid4()}")
    response = await chat.send_message(UserMessage(text=prompt))
    text = response if isinstance(response, str) else str(response)
    try:
        return _parse_json(text)
    except Exception as e:
        logger.error("LLM JSON parse failed: %s -- raw: %s", e, text[:500])
        raise


# ---------- High-level functions ----------
async def analyze_resume(resume_text: str) -> dict:
    prompt = f"""Analyze the following resume and return STRICT JSON with this exact shape:
{{
  "ats_score": <integer 0-100>,
  "score_breakdown": {{
     "formatting": <0-100>,
     "keywords": <0-100>,
     "experience": <0-100>,
     "education": <0-100>,
     "skills": <0-100>,
     "impact": <0-100>
  }},
  "strengths": [<3-5 short strings>],
  "weaknesses": [<3-5 short strings>],
  "suggestions": [<5-7 specific actionable improvements>],
  "extracted_skills": [<list of technical & soft skills as short strings>],
  "summary": "<2-3 sentence executive summary of the candidate>"
}}

RESUME TEXT:
\"\"\"
{resume_text[:12000]}
\"\"\"
"""
    return await _ask(prompt)


async def match_job(resume_text: str, job_description: str) -> dict:
    prompt = f"""Compare the resume against the job description. Return STRICT JSON:
{{
  "match_score": <0-100>,
  "matched_skills": [<skills present in both>],
  "missing_skills": [<important JD skills missing from resume>],
  "recommendations": [<5 specific improvements to increase match>],
  "summary": "<2-3 sentence verdict>"
}}

RESUME:
\"\"\"
{resume_text[:8000]}
\"\"\"

JOB DESCRIPTION:
\"\"\"
{job_description[:6000]}
\"\"\"
"""
    return await _ask(prompt)


async def generate_questions(
    role: str, seniority: str, focus: str, num: int, resume_text: str | None
) -> dict:
    resume_block = f'\n\nCANDIDATE RESUME:\n"""\n{resume_text[:6000]}\n"""' if resume_text else ""
    prompt = f"""Generate {num} interview questions for a {seniority} {role}. Focus area: {focus}.
Return STRICT JSON:
{{
  "questions": [
    {{
      "question": "<the question>",
      "category": "<behavioral|technical|system-design|coding|culture>",
      "ideal_answer": "<concise model answer, 3-5 sentences>",
      "tips": [<3 short tips for answering well>]
    }}
  ]
}}
Make questions realistic, progressive in difficulty, and tailored to the role.{resume_block}
"""
    return await _ask(prompt)


async def evaluate_answer(question: str, ideal: str, user_answer: str) -> dict:
    prompt = f"""You are evaluating a candidate's interview answer. Return STRICT JSON:
{{
  "score": <0-10 integer>,
  "feedback": "<2-4 sentence constructive review>",
  "improvements": [<2-3 specific, actionable bullet improvements>]
}}

QUESTION: {question}
IDEAL ANSWER: {ideal}
CANDIDATE'S ANSWER: {user_answer}
"""
    return await _ask(prompt)


async def evaluate_code(problem_title: str, description: str, code: str, language: str) -> dict:
    prompt = f"""Evaluate this coding solution. Return STRICT JSON:
{{
  "passed": <integer count of passing logical tests, 0-5>,
  "total": 5,
  "feedback": "<3-4 sentence review covering correctness, complexity, edge cases>"
}}

PROBLEM: {problem_title}
DESCRIPTION: {description}
LANGUAGE: {language}
CODE:
```
{code[:6000]}
```
"""
    return await _ask(prompt)
