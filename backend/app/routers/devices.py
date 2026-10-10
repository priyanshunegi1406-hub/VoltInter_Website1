import uuid
from datetime import datetime, timezone, timedelta
from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.models import User, Device, InstallationEvent, SystemLog
from app.schemas import (
    DeviceRegisterRequest,
    DeviceUpdateRequest,
    DeviceResponse,
    InstallationEventCreate,
    InstallationEventResponse
)
from app.routers.deps import get_current_user

router = APIRouter(prefix="/devices", tags=["Devices & Activation"])

def generate_device_token() -> str:
    # Random device registration identifier avoiding hardware serial numbers
    return f"volt-dev-{uuid.uuid4().hex[:12]}"

@router.get("", response_model=List[DeviceResponse])
def list_devices(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    devices = db.query(Device).filter(Device.user_id == current_user.id).order_by(Device.first_registered_at.desc()).all()
    return devices

@router.post("/register", response_model=DeviceResponse, status_code=status.HTTP_201_CREATED)
def register_device(
    req: DeviceRegisterRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    reg_id = generate_device_token()
    device = Device(
        user_id=current_user.id,
        registration_id=reg_id,
        nickname=req.nickname.strip(),
        os=req.os or "Windows",
        app_version=req.app_version or "1.0.0",
        is_active=True,
        is_revoked=False
    )
    db.add(device)
    db.commit()
    db.refresh(device)

    # Record activation event
    event = InstallationEvent(
        user_id=current_user.id,
        device_id=device.id,
        event_type="activation",
        verification_status="verified",
        details={"registration_id": reg_id, "nickname": device.nickname, "os": device.os}
    )
    db.add(event)
    db.commit()

    return device

@router.patch("/{device_id}", response_model=DeviceResponse)
def update_device(
    device_id: str,
    req: DeviceUpdateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    device = db.query(Device).filter(
        Device.id == device_id,
        Device.user_id == current_user.id
    ).first()
    if not device:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found.")

    if req.nickname is not None:
        device.nickname = req.nickname.strip()
    if req.is_active is not None and not device.is_revoked:
        device.is_active = req.is_active

    db.commit()
    db.refresh(device)
    return device

@router.post("/{device_id}/revoke", response_model=DeviceResponse)
def revoke_device(
    device_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    device = db.query(Device).filter(
        Device.id == device_id,
        Device.user_id == current_user.id
    ).first()
    if not device:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Device not found.")

    device.is_revoked = True
    device.is_active = False
    
    event = InstallationEvent(
        user_id=current_user.id,
        device_id=device.id,
        event_type="revocation",
        verification_status="verified",
        details={"reason": "User requested device revocation"}
    )
    db.add(event)
    db.commit()
    db.refresh(device)
    return device

@router.post("/events", response_model=InstallationEventResponse, status_code=status.HTTP_201_CREATED)
def record_event(
    req: InstallationEventCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """
    Clearly distinguishes download, installation, activation, and revocation events.
    Download events are marked as 'unverified' installations.
    """
    dev_id = None
    if req.device_registration_id:
        dev = db.query(Device).filter(
            Device.registration_id == req.device_registration_id,
            Device.user_id == current_user.id
        ).first()
        if dev:
            dev_id = dev.id
            dev.last_seen_at = datetime.now(timezone.utc)

    # Verification policy
    if req.event_type == "activation" and dev_id:
        v_status = "verified"
    elif req.event_type == "download":
        v_status = "unverified"
    elif req.event_type == "installation":
        v_status = "pending"
    else:
        v_status = "verified" if dev_id else "unverified"

    event = InstallationEvent(
        user_id=current_user.id,
        integration_id=req.integration_id,
        device_id=dev_id,
        event_type=req.event_type,
        verification_status=v_status,
        details=req.details or {}
    )
    db.add(event)
    db.commit()
    db.refresh(event)
    return event

@router.get("/events", response_model=List[InstallationEventResponse])
def list_events(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    events = db.query(InstallationEvent).filter(
        InstallationEvent.user_id == current_user.id
    ).order_by(InstallationEvent.created_at.desc()).limit(100).all()
    return events
