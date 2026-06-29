"""
Comprehensive backend test suite for AI Resume Analyzer & Interview Prep.
Tests use the public REACT_APP_BACKEND_URL with /api prefix.
Note: AI-powered endpoints can take 5-15s and are marked accordingly.
"""
import io
import os
import uuid
import pytest
import requests
from dotenv import load_dotenv

load_dotenv("/app/frontend/.env")

BASE = os.environ.get("REACT_APP_BACKEND_URL", "").rstrip("/") + "/api"
TIMEOUT = 60  # generous for AI calls

ADMIN_EMAIL = "admin@resumeai.com"
ADMIN_PASSWORD = "Admin@12345"


# ---------- Helpers / Fixtures ----------

def _rand_email():
    return f"qa-{uuid.uuid4().hex[:8]}@example.com"


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


@pytest.fixture(scope="session")
def user_token(session):
    email = _rand_email()
    r = session.post(f"{BASE}/auth/register", json={
        "email": email, "full_name": "QA User", "password": "StrongPass123"
    }, timeout=TIMEOUT)
    assert r.status_code == 201, r.text
    return r.json()["access_token"], email


@pytest.fixture(scope="session")
def user_headers(user_token):
    token, _ = user_token
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture(scope="session")
def admin_headers(session):
    r = session.post(f"{BASE}/auth/login", json={
        "email": ADMIN_EMAIL, "password": ADMIN_PASSWORD
    }, timeout=TIMEOUT)
    assert r.status_code == 200, r.text
    assert r.json()["user"]["role"] == "admin"
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


def _make_pdf_bytes(text: str = "John Doe Software Engineer\nSkills: Python, FastAPI, MongoDB, React\nExperience: 5 years\nEducation: BS Computer Science\n") -> bytes:
    from reportlab.pdfgen import canvas
    from reportlab.lib.pagesizes import letter
    buf = io.BytesIO()
    c = canvas.Canvas(buf, pagesize=letter)
    y = 750
    for line in text.splitlines():
        c.drawString(72, y, line)
        y -= 18
    c.drawString(72, y - 20, "Worked on backend microservices using Python, Docker, AWS, REST APIs.")
    c.drawString(72, y - 40, "Built dashboards with React, TypeScript, Tailwind. Led a team of 4.")
    c.drawString(72, y - 60, "Contact: john@example.com | +1-555-0100")
    c.showPage()
    c.save()
    return buf.getvalue()


# ---------- Health ----------

class TestHealth:
    def test_health(self, session):
        r = session.get(f"{BASE}/health", timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.json()["status"] == "healthy"


# ---------- Auth ----------

class TestAuth:
    def test_register_returns_token_and_user(self, session):
        email = _rand_email()
        r = session.post(f"{BASE}/auth/register", json={
            "email": email, "full_name": "Reg Test", "password": "Secret123"
        }, timeout=TIMEOUT)
        assert r.status_code == 201, r.text
        data = r.json()
        assert "access_token" in data and isinstance(data["access_token"], str)
        assert data["user"]["email"] == email
        assert data["user"]["role"] == "user"

    def test_register_duplicate_email_409(self, session):
        email = _rand_email()
        session.post(f"{BASE}/auth/register", json={
            "email": email, "full_name": "Dup", "password": "Secret123"
        }, timeout=TIMEOUT)
        r = session.post(f"{BASE}/auth/register", json={
            "email": email, "full_name": "Dup2", "password": "Secret123"
        }, timeout=TIMEOUT)
        assert r.status_code == 409

    def test_register_short_password_rejected(self, session):
        r = session.post(f"{BASE}/auth/register", json={
            "email": _rand_email(), "full_name": "Short", "password": "abc"
        }, timeout=TIMEOUT)
        assert r.status_code in (400, 422), r.text

    def test_login_success(self, session):
        email = _rand_email()
        session.post(f"{BASE}/auth/register", json={
            "email": email, "full_name": "Login", "password": "Secret123"
        }, timeout=TIMEOUT)
        r = session.post(f"{BASE}/auth/login", json={
            "email": email, "password": "Secret123"
        }, timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.json()["access_token"]

    def test_login_wrong_password_401(self, session):
        email = _rand_email()
        session.post(f"{BASE}/auth/register", json={
            "email": email, "full_name": "WP", "password": "Secret123"
        }, timeout=TIMEOUT)
        r = session.post(f"{BASE}/auth/login", json={
            "email": email, "password": "wrong"
        }, timeout=TIMEOUT)
        assert r.status_code == 401

    def test_me_requires_auth(self, session):
        r = session.get(f"{BASE}/auth/me", timeout=TIMEOUT)
        assert r.status_code == 401

    def test_me_returns_user(self, session, user_headers, user_token):
        _, email = user_token
        r = session.get(f"{BASE}/auth/me", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.json()["email"] == email

    def test_patch_me_updates_profile(self, session, user_headers):
        payload = {"full_name": "Updated Name", "bio": "QA bio", "target_role": "Senior Engineer"}
        r = session.patch(f"{BASE}/auth/me", headers=user_headers,
                          json=payload, timeout=TIMEOUT)
        assert r.status_code == 200
        data = r.json()
        assert data["full_name"] == "Updated Name"
        assert data["bio"] == "QA bio"
        assert data["target_role"] == "Senior Engineer"

    def test_admin_seeded(self, session, admin_headers):
        r = session.get(f"{BASE}/auth/me", headers=admin_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.json()["role"] == "admin"


# ---------- Coding ----------

class TestCoding:
    def test_list_problems(self, session):
        r = session.get(f"{BASE}/coding/problems", timeout=TIMEOUT)
        assert r.status_code == 200
        probs = r.json()
        assert len(probs) >= 6
        for p in probs:
            assert "title" in p and "difficulty" in p
            assert "test_cases" in p or "id" in p

    def test_get_two_sum(self, session):
        r = session.get(f"{BASE}/coding/problems/two-sum", timeout=TIMEOUT)
        assert r.status_code == 200
        p = r.json()
        assert p["id"] == "two-sum"
        assert "test_cases" in p

    @pytest.mark.slow
    def test_submit_attempt(self, session, user_headers):
        code = "def two_sum(nums, target):\n  for i,a in enumerate(nums):\n    for j,b in enumerate(nums):\n      if i!=j and a+b==target: return [i,j]"
        r = session.post(f"{BASE}/coding/submit", headers=user_headers, json={
            "problem_id": "two-sum", "language": "python", "code": code
        }, timeout=TIMEOUT)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "passed" in data and "total" in data
        assert isinstance(data["passed"], int)
        assert "feedback" in data

    def test_list_attempts(self, session, user_headers):
        r = session.get(f"{BASE}/coding/attempts", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------- Resumes ----------

@pytest.fixture(scope="session")
def uploaded_resume(session, user_headers):
    pdf = _make_pdf_bytes()
    files = {"file": ("test_resume.pdf", pdf, "application/pdf")}
    headers = {k: v for k, v in user_headers.items()}
    r = requests.post(f"{BASE}/resumes/upload", headers=headers, files=files, timeout=120)
    assert r.status_code == 200, r.text
    return r.json()


class TestResumes:
    @pytest.mark.slow
    def test_upload_resume_pdf(self, uploaded_resume):
        data = uploaded_resume
        assert data.get("id")
        a = data.get("analysis")
        assert a is not None, "analysis missing"
        for f in ["ats_score", "score_breakdown", "strengths", "weaknesses",
                  "suggestions", "extracted_skills", "summary"]:
            assert f in a, f"Missing analysis field {f}"

    def test_upload_rejects_non_pdf(self, session, user_headers):
        files = {"file": ("test.txt", b"plain text content", "text/plain")}
        r = requests.post(f"{BASE}/resumes/upload",
                          headers={"Authorization": user_headers["Authorization"]},
                          files=files, timeout=TIMEOUT)
        assert r.status_code in (400, 415, 422), r.text

    def test_list_resumes(self, session, user_headers, uploaded_resume):
        r = session.get(f"{BASE}/resumes", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        items = r.json()
        assert any(i["id"] == uploaded_resume["id"] for i in items)

    def test_get_resume_detail(self, session, user_headers, uploaded_resume):
        r = session.get(f"{BASE}/resumes/{uploaded_resume['id']}",
                        headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.json()["id"] == uploaded_resume["id"]

    def test_download_pdf_report(self, session, user_headers, uploaded_resume):
        r = session.get(f"{BASE}/resumes/{uploaded_resume['id']}/report",
                        headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.headers.get("content-type", "").startswith("application/pdf")
        assert len(r.content) > 100

    @pytest.mark.slow
    def test_job_match(self, session, user_headers, uploaded_resume):
        jd = "Looking for a senior backend engineer skilled in Python, FastAPI, MongoDB, Docker, AWS, and microservices."
        r = session.post(f"{BASE}/resumes/{uploaded_resume['id']}/match",
                         headers=user_headers,
                         json={"resume_id": uploaded_resume["id"], "job_description": jd},
                         timeout=120)
        assert r.status_code == 200, r.text
        d = r.json()
        assert "match_score" in d
        assert "matched_skills" in d and "missing_skills" in d
        assert "recommendations" in d

    def test_match_history(self, session, user_headers):
        r = session.get(f"{BASE}/resumes/matches/history", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------- Interview ----------

@pytest.fixture(scope="session")
def interview_session_id(session, user_headers):
    r = session.post(f"{BASE}/interview/generate", headers=user_headers, json={
        "role": "Backend Engineer", "seniority": "mid", "focus": "mixed", "num_questions": 3
    }, timeout=120)
    assert r.status_code == 200, r.text
    return r.json()


class TestInterview:
    @pytest.mark.slow
    def test_generate(self, interview_session_id):
        data = interview_session_id
        assert data.get("id")
        assert len(data.get("questions", [])) >= 1
        assert "question" in data["questions"][0]

    def test_list_sessions(self, session, user_headers):
        r = session.get(f"{BASE}/interview/sessions", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_get_session(self, session, user_headers, interview_session_id):
        sid = interview_session_id["id"]
        r = session.get(f"{BASE}/interview/sessions/{sid}", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert r.json()["id"] == sid

    @pytest.mark.slow
    def test_evaluate_answer(self, session, user_headers, interview_session_id):
        sid = interview_session_id["id"]
        r = session.post(f"{BASE}/interview/evaluate", headers=user_headers, json={
            "session_id": sid, "question_index": 0,
            "user_answer": "I would use indexes, profile slow queries, and add caching."
        }, timeout=120)
        assert r.status_code == 200, r.text
        d = r.json()
        assert "score" in d and "feedback" in d


# ---------- Dashboard ----------

class TestDashboard:
    def test_summary(self, session, user_headers):
        r = session.get(f"{BASE}/dashboard/summary", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        d = r.json()
        for key in ["counts", "score_series", "top_skills", "activity"]:
            assert key in d, f"Missing {key}"
        for c in ["resumes", "matches", "interviews", "coding_attempts"]:
            assert c in d["counts"]

    def test_notifications(self, session, user_headers):
        r = session.get(f"{BASE}/dashboard/notifications", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert isinstance(r.json(), list)


# ---------- Admin ----------

class TestAdmin:
    def test_stats_admin(self, session, admin_headers):
        r = session.get(f"{BASE}/admin/stats", headers=admin_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert "totals" in r.json()

    def test_stats_forbidden_for_user(self, session, user_headers):
        r = session.get(f"{BASE}/admin/stats", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 403

    def test_list_users_admin(self, session, admin_headers):
        r = session.get(f"{BASE}/admin/users", headers=admin_headers, timeout=TIMEOUT)
        assert r.status_code == 200
        assert isinstance(r.json(), list)

    def test_list_users_forbidden_for_user(self, session, user_headers):
        r = session.get(f"{BASE}/admin/users", headers=user_headers, timeout=TIMEOUT)
        assert r.status_code == 403

    def test_admin_role_update_and_delete(self, session, admin_headers):
        # create a throwaway user
        email = _rand_email()
        rr = session.post(f"{BASE}/auth/register", json={
            "email": email, "full_name": "ThrowAway", "password": "Secret123"
        }, timeout=TIMEOUT)
        uid = rr.json()["user"]["id"]

        # role change
        r1 = session.patch(f"{BASE}/admin/users/{uid}/role?role=admin",
                           headers=admin_headers, timeout=TIMEOUT)
        assert r1.status_code == 200

        # delete
        r2 = session.delete(f"{BASE}/admin/users/{uid}", headers=admin_headers, timeout=TIMEOUT)
        assert r2.status_code in (200, 204)
