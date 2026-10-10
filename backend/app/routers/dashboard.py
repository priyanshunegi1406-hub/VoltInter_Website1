from datetime import datetime, timezone, timedelta
from typing import Dict, Any, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import User, Device, BenchmarkRun, BenchmarkResult, InstallationEvent
from app.schemas import DashboardSummaryResponse
from app.routers.deps import get_current_user
from app.services.energy import energy_service
from app.services.telemetry import telemetry_service

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/summary", response_model=DashboardSummaryResponse)
def get_dashboard_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # 1. Device counts
    user_devices = db.query(Device).filter(Device.user_id == current_user.id).all()
    total_devices = len(user_devices)
    
    # Active devices: not revoked, marked active, and seen recently (or active status)
    active_devices = len([d for d in user_devices if d.is_active and not d.is_revoked])

    # 2. Benchmark runs
    user_runs = db.query(BenchmarkRun).filter(BenchmarkRun.user_id == current_user.id).all()
    total_benchmarks = len(user_runs)

    # Calculate baseline vs adaptive energies
    baseline_runs = [r for r in user_runs if r.mode == "baseline" and r.status == "completed"]
    adaptive_runs = [r for r in user_runs if r.mode == "adaptive" and r.status == "completed"]

    def extract_total_joules(runs: List[BenchmarkRun]):
        valid_joules = []
        for r in runs:
            j = r.summary_metrics.get("total_energy_joules")
            if j is not None and isinstance(j, (int, float)):
                valid_joules.append(j)
        return sum(valid_joules) if valid_joules else None

    baseline_joules = extract_total_joules(baseline_runs)
    adaptive_joules = extract_total_joules(adaptive_runs)

    # Calculate energy savings
    savings_calc = energy_service.calculate_energy_savings(baseline_joules, adaptive_joules)

    # Average latency across all completed runs
    latencies = [
        r.summary_metrics.get("avg_latency_ms")
        for r in user_runs
        if r.summary_metrics.get("avg_latency_ms") is not None
    ]
    avg_latency = round(sum(latencies) / len(latencies), 2) if latencies else None

    # Recent activity
    recent_events = db.query(InstallationEvent).filter(
        InstallationEvent.user_id == current_user.id
    ).order_by(InstallationEvent.created_at.desc()).limit(5).all()

    activity_feed = []
    for ev in recent_events:
        activity_feed.append({
            "id": ev.id,
            "event_type": ev.event_type,
            "status": ev.verification_status,
            "timestamp": ev.created_at.isoformat(),
            "details": ev.details
        })

    # Telemetry snapshot
    current_telemetry = telemetry_service.get_hardware_telemetry()

    return DashboardSummaryResponse(
        total_devices=total_devices,
        active_devices=active_devices,
        total_benchmarks=total_benchmarks,
        baseline_energy_joules=baseline_joules,
        adaptive_energy_joules=adaptive_joules,
        energy_saved_percent=savings_calc.get("energy_saved_percent"),
        energy_diff_joules=savings_calc.get("difference_joules"),
        average_latency_ms=avg_latency,
        recent_activity=activity_feed,
        hardware_status=current_telemetry
    )
