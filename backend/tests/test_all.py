import pytest
import os
import sys

# Ensure backend root is on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from fastapi.testclient import TestClient
from app.main import app
from app.core.security import get_password_hash, verify_password
from app.services.controller import adaptive_controller
from app.services.energy import energy_service
from app.core.ssrf import validate_endpoint_url

client = TestClient(app)

def test_password_hash_and_verify():
    pwd = "SecretPassword123!"
    hashed = get_password_hash(pwd)
    assert hashed != pwd
    assert verify_password(pwd, hashed) is True
    assert verify_password("WrongPassword!", hashed) is False

def test_adaptive_controller_complexity_and_plan():
    # Low complexity
    c_low, info_low = adaptive_controller.classify_prompt_complexity("What is 2+2?")
    assert c_low == "LOW"
    
    # High complexity
    complex_prompt = (
        "Explain in detail the mathematical derivation of backpropagation step by step, "
        "and implement an algorithm in python code to benchmark memory consumption."
    )
    c_high, info_high = adaptive_controller.classify_prompt_complexity(complex_prompt)
    assert c_high in ("MEDIUM", "HIGH")

    # Evaluate plan - Baseline vs Adaptive
    plan_base = adaptive_controller.evaluate_inference_plan(
        prompt="Simple prompt",
        mode="baseline",
        user_max_tokens=1024
    )
    assert plan_base["mode"] == "baseline"
    assert plan_base["applied_max_tokens"] >= 1024

    plan_adapt = adaptive_controller.evaluate_inference_plan(
        prompt="Simple prompt",
        mode="adaptive",
        user_max_tokens=1024
    )
    assert plan_adapt["mode"] == "adaptive"
    assert plan_adapt["applied_max_tokens"] <= 512

def test_energy_calculations():
    # External meter measured: Start 10.0 Wh, End 10.5 Wh (delta 0.5 Wh = 1800 Joules)
    m = energy_service.calculate_trial_energy(
        meter_start_wh=10.0,
        meter_end_wh=10.5,
        duration_seconds=2.0,
        avg_power_watts=30.0
    )
    assert m["reading_type"] == "Measured"
    assert m["energy_joules"] == 1800.0

    # Missing meter readings -> estimated via host power model
    est = energy_service.calculate_trial_energy(
        meter_start_wh=None,
        meter_end_wh=None,
        duration_seconds=3.0,
        avg_power_watts=40.0
    )
    assert est["reading_type"] == "Estimated"
    assert est["energy_joules"] == 120.0

    # Energy savings percentage: (200 - 100) / 200 = 50%
    savings = energy_service.calculate_energy_savings(200.0, 100.0)
    assert savings["is_valid"] is True
    assert savings["energy_saved_percent"] == 50.0

    # Missing baseline energy -> returns invalid / not available
    missing_savings = energy_service.calculate_energy_savings(None, 100.0)
    assert missing_savings["is_valid"] is False
    assert missing_savings["energy_saved_percent"] is None

def test_ssrf_validator():
    # Public https is safe
    ok, _ = validate_endpoint_url("https://api.openai.com/v1")
    assert ok is True

    # Cloud metadata ip is blocked
    bad_meta, _ = validate_endpoint_url("http://169.254.169.254/latest/meta-data")
    assert bad_meta is False

    # Localhost blocked unless allow_localhost=True
    bad_local, _ = validate_endpoint_url("http://localhost:11434")
    assert bad_local is False

    ok_local, _ = validate_endpoint_url("http://localhost:11434", allow_localhost=True)
    assert ok_local is True

def test_auth_end_to_end_and_isolation():
    import uuid
    uid = uuid.uuid4().hex[:6]
    email1 = f"user1_{uid}@test.com"
    email2 = f"user2_{uid}@test.com"
    pw = "StrongPassword123!"

    # 1. Register User 1
    r1 = client.post("/api/auth/register", json={
        "full_name": "Test User 1",
        "email": email1,
        "password": pw,
        "password_confirm": pw
    })
    assert r1.status_code == 201
    tok1 = r1.json()["access_token"]
    u1_headers = {"Authorization": f"Bearer {tok1}"}

    # 2. Duplicate email rejected
    r_dup = client.post("/api/auth/register", json={
        "full_name": "Duplicate User",
        "email": email1,
        "password": pw,
        "password_confirm": pw
    })
    assert r_dup.status_code == 400

    # 3. Login
    r_login = client.post("/api/auth/login", json={
        "email": email1,
        "password": pw
    })
    assert r_login.status_code == 200
    assert "access_token" in r_login.json()

    # 4. Unauthorized access rejected
    r_unauth = client.get("/api/users/me")
    assert r_unauth.status_code == 401

    # 5. Register User 2
    r2 = client.post("/api/auth/register", json={
        "full_name": "Test User 2",
        "email": email2,
        "password": pw,
        "password_confirm": pw
    })
    assert r2.status_code == 201
    tok2 = r2.json()["access_token"]
    u2_headers = {"Authorization": f"Bearer {tok2}"}

    # 6. Integration creation for User 1
    r_integ = client.post("/api/integrations", json={
        "name": "Local LLM",
        "category": "llm_inference",
        "integration_type": "local_service",
        "url": "http://127.0.0.1:11434",
        "allow_localhost": True
    }, headers=u1_headers)
    assert r_integ.status_code == 201
    integ_id = r_integ.json()["id"]

    # 7. Cross-user resource access prevention (User 2 cannot see or access User 1's integration)
    r_cross = client.get(f"/api/integrations/{integ_id}", headers=u2_headers)
    assert r_cross.status_code == 404

    # 8. Device registration and activation
    r_dev = client.post("/api/devices/register", json={
        "nickname": "Work Laptop",
        "os": "Windows 11"
    }, headers=u1_headers)
    assert r_dev.status_code == 201
    dev_data = r_dev.json()
    assert dev_data["registration_id"].startswith("volt-dev-")
    dev_id = dev_data["id"]

    # Revoke device
    r_rev = client.post(f"/api/devices/{dev_id}/revoke", headers=u1_headers)
    assert r_rev.status_code == 200
    assert r_rev.json()["is_revoked"] is True

    # 9. Benchmark run execution
    r_bench = client.post("/api/benchmarks", json={
        "model_name": "test-model",
        "mode": "adaptive",
        "trial_count": 1,
        "warmup_count": 0,
        "prompts": ["What is renewable energy?"],
        "meter_start_wh": 50.0,
        "meter_end_wh": 50.1
    }, headers=u1_headers)
    assert r_bench.status_code == 201
    bench_data = r_bench.json()
    assert bench_data["status"] == "completed"
    run_id = bench_data["id"]

    # 10. Benchmark CSV export
    r_export = client.get(f"/api/benchmarks/{run_id}/export", headers=u1_headers)
    assert r_export.status_code == 200
    assert "text/csv" in r_export.headers.get("content-type", "")
    assert "Prompt_ID" in r_export.text
    assert "Energy_Joules" in r_export.text

    # 11. Dashboard Summary
    r_dash = client.get("/api/dashboard/summary", headers=u1_headers)
    assert r_dash.status_code == 200
    dash_json = r_dash.json()
    assert dash_json["total_devices"] >= 1
    assert dash_json["total_benchmarks"] >= 1
    assert "hardware_status" in dash_json
