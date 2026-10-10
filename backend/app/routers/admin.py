from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import User, Device, InstallationEvent, Integration, BenchmarkRun, SystemLog
from app.schemas import AdminSummaryResponse, UserResponse
from app.routers.deps import get_current_admin
from app.services.telemetry import telemetry_service

router = APIRouter(prefix="/admin", tags=["Administration"])

@router.get("/summary", response_model=AdminSummaryResponse)
def get_admin_summary(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    total_users = db.query(User).count()
    total_devices = db.query(Device).count()
    
    verified_installations = db.query(InstallationEvent).filter(
        InstallationEvent.event_type == "installation",
        InstallationEvent.verification_status == "verified"
    ).count()

    verified_activations = db.query(InstallationEvent).filter(
        InstallationEvent.event_type == "activation",
        InstallationEvent.verification_status == "verified"
    ).count()

    total_integrations = db.query(Integration).count()
    total_benchmarks = db.query(BenchmarkRun).count()

    recent_errors = db.query(SystemLog).filter(
        SystemLog.level == "error"
    ).order_by(SystemLog.created_at.desc()).limit(10).all()

    error_feed = [
        {
            "id": err.id,
            "action": err.action,
            "message": err.message,
            "created_at": err.created_at.isoformat(),
            "details": err.details
        }
        for err in recent_errors
    ]

    telemetry = telemetry_service.get_hardware_telemetry()
    service_health = {
        "status": "healthy",
        "cpu_state": telemetry["system_pressure_state"],
        "active_workers": 1,
        "database_connected": True
    }

    return AdminSummaryResponse(
        total_users=total_users,
        total_devices=total_devices,
        verified_installations=verified_installations,
        verified_activations=verified_activations,
        total_integrations=total_integrations,
        total_benchmarks=total_benchmarks,
        service_health=service_health,
        recent_errors=error_feed
    )

@router.get("/users", response_model=List[UserResponse])
def list_all_users(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    users = db.query(User).order_by(User.created_at.desc()).all()
    return users

@router.post("/users/{target_user_id}/toggle-status", response_model=UserResponse)
def toggle_user_status(
    target_user_id: str,
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    target = db.query(User).filter(User.id == target_user_id).first()
    if not target:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    
    if target.id == admin_user.id:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Cannot deactivate your own administrator account.")

    target.is_active = not target.is_active
    db.commit()
    db.refresh(target)
    return target

@router.get("/logs")
def get_audit_logs(
    db: Session = Depends(get_db),
    admin_user: User = Depends(get_current_admin)
):
    logs = db.query(SystemLog).order_by(SystemLog.created_at.desc()).limit(100).all()
    return [
        {
            "id": l.id,
            "user_id": l.user_id,
            "level": l.level,
            "action": l.action,
            "message": l.message,
            "created_at": l.created_at.isoformat(),
            "details": l.details
        }
        for l in logs
    ]
