"""Smoke tests for backend API endpoints (pytest)."""
import os
import uuid
import pytest
import httpx

BASE = os.environ.get("API_BASE", "http://localhost:8001/api")


@pytest.fixture(scope="module")
def client():
    with httpx.Client(base_url=BASE, timeout=30) as c:
        yield c


def _rand_email():
    return f"qa-{uuid.uuid4().hex[:8]}@example.com"


def test_health(client):
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "healthy"


def test_register_login_me(client):
    email = _rand_email()
    r = client.post("/auth/register", json={
        "email": email, "full_name": "QA Bot", "password": "QaPass!234",
    })
    assert r.status_code == 201, r.text
    token = r.json()["access_token"]
    assert token

    r2 = client.post("/auth/login", json={"email": email, "password": "QaPass!234"})
    assert r2.status_code == 200
    token2 = r2.json()["access_token"]
    assert token2

    r3 = client.get("/auth/me", headers={"Authorization": f"Bearer {token2}"})
    assert r3.status_code == 200
    assert r3.json()["email"] == email


def test_duplicate_email_rejected(client):
    email = _rand_email()
    client.post("/auth/register", json={"email": email, "full_name": "X", "password": "secret123"})
    r = client.post("/auth/register", json={"email": email, "full_name": "Y", "password": "secret123"})
    assert r.status_code == 409


def test_invalid_login(client):
    r = client.post("/auth/login", json={"email": _rand_email(), "password": "nope"})
    assert r.status_code == 401


def test_protected_requires_auth(client):
    r = client.get("/dashboard/summary")
    assert r.status_code == 401


def test_admin_seeded(client):
    r = client.post("/auth/login", json={
        "email": "admin@resumeai.com", "password": "Admin@12345",
    })
    assert r.status_code == 200
    assert r.json()["user"]["role"] == "admin"


def test_coding_problems_public(client):
    r = client.get("/coding/problems")
    assert r.status_code == 200
    problems = r.json()
    assert len(problems) >= 6
    assert all("title" in p and "difficulty" in p for p in problems)
