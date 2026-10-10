from fastapi import APIRouter, Depends
from app.schemas import TelemetryResponse
from app.services.telemetry import telemetry_service
from app.routers.deps import get_current_user
from app.models import User

router = APIRouter(prefix="/telemetry", tags=["Telemetry"])

@router.get("/current", response_model=TelemetryResponse)
def get_current_telemetry(current_user: User = Depends(get_current_user)):
    """Returns real-time host hardware telemetry labeled by accuracy type."""
    return telemetry_service.get_hardware_telemetry()
