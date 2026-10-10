import time
import httpx
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.db.database import get_db
from app.models import User, Integration, SystemLog
from app.schemas import (
    IntegrationCreate,
    IntegrationUpdate,
    IntegrationResponse,
    TestConnectionResponse,
    InferenceRequest,
    InferenceResponse
)
from app.routers.deps import get_current_user
from app.core.ssrf import validate_endpoint_url
from app.services.inference import inference_engine

router = APIRouter(prefix="/integrations", tags=["Integrations"])

def _to_response(item: Integration) -> IntegrationResponse:
    return IntegrationResponse(
        id=item.id,
        name=item.name,
        category=item.category,
        integration_type=item.integration_type,
        url=item.url,
        description=item.description,
        is_enabled=item.is_enabled,
        allow_localhost=item.allow_localhost,
        config=item.config or {},
        has_api_key=bool(item.api_key_secret),
        created_at=item.created_at,
        updated_at=item.updated_at
    )

@router.get("", response_model=List[IntegrationResponse])
def list_integrations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    items = db.query(Integration).filter(Integration.user_id == current_user.id).order_by(Integration.created_at.desc()).all()
    return [_to_response(i) for i in items]

@router.post("", response_model=IntegrationResponse, status_code=status.HTTP_201_CREATED)
def create_integration(
    req: IntegrationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Validate SSRF
    is_safe, msg = validate_endpoint_url(req.url, allow_localhost=req.allow_localhost)
    if not is_safe:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid URL: {msg}")

    integration = Integration(
        user_id=current_user.id,
        name=req.name.strip(),
        category=req.category,
        integration_type=req.integration_type,
        url=req.url.strip(),
        description=req.description,
        is_enabled=req.is_enabled,
        allow_localhost=req.allow_localhost,
        config=req.config or {},
        api_key_secret=req.api_key.strip() if req.api_key else None
    )
    db.add(integration)
    db.commit()
    db.refresh(integration)

    db.add(SystemLog(
        user_id=current_user.id,
        level="info",
        action="integration_created",
        message=f"Integration '{integration.name}' ({integration.integration_type}) created.",
        details={"integration_id": integration.id, "type": integration.integration_type}
    ))
    db.commit()

    return _to_response(integration)

@router.get("/{integration_id}", response_model=IntegrationResponse)
def get_integration(
    integration_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(Integration).filter(
        Integration.id == integration_id,
        Integration.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found.")
    return _to_response(item)

@router.patch("/{integration_id}", response_model=IntegrationResponse)
def update_integration(
    integration_id: str,
    req: IntegrationUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(Integration).filter(
        Integration.id == integration_id,
        Integration.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found.")

    allow_local = req.allow_localhost if req.allow_localhost is not None else item.allow_localhost

    if req.url is not None:
        is_safe, msg = validate_endpoint_url(req.url, allow_localhost=allow_local)
        if not is_safe:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=f"Invalid URL: {msg}")
        item.url = req.url.strip()

    if req.name is not None:
        item.name = req.name.strip()
    if req.category is not None:
        item.category = req.category
    if req.integration_type is not None:
        item.integration_type = req.integration_type
    if req.description is not None:
        item.description = req.description
    if req.is_enabled is not None:
        item.is_enabled = req.is_enabled
    if req.allow_localhost is not None:
        item.allow_localhost = req.allow_localhost
    if req.config is not None:
        item.config = req.config
    if req.api_key is not None:
        item.api_key_secret = req.api_key.strip() if req.api_key else None

    db.commit()
    db.refresh(item)
    return _to_response(item)

@router.delete("/{integration_id}")
def delete_integration(
    integration_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(Integration).filter(
        Integration.id == integration_id,
        Integration.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found.")

    db.delete(item)
    db.commit()
    return {"message": "Integration removed successfully."}

@router.post("/{integration_id}/test", response_model=TestConnectionResponse)
async def test_integration_connection(
    integration_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(Integration).filter(
        Integration.id == integration_id,
        Integration.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found.")

    if item.integration_type == "download_link":
        return TestConnectionResponse(
            success=True,
            status_code=200,
            latency_ms=0.0,
            message="Download link endpoint verified as formatted URL.",
            details={"type": "download_link", "url": item.url}
        )

    # Test HTTP/API reachability
    start_t = time.perf_counter()
    headers = {}
    if item.api_key_secret:
        headers["Authorization"] = f"Bearer {item.api_key_secret}"

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(item.url, headers=headers)
            lat = round((time.perf_counter() - start_t) * 1000.0, 2)
            return TestConnectionResponse(
                success=True,
                status_code=resp.status_code,
                latency_ms=lat,
                message=f"Connection successful. Responded with status {resp.status_code}.",
                details={"headers": dict(resp.headers)}
            )
    except httpx.HTTPError as ex:
        lat = round((time.perf_counter() - start_t) * 1000.0, 2)
        return TestConnectionResponse(
            success=False,
            status_code=None,
            latency_ms=lat,
            message=f"Connection failed: {str(ex)}",
            details={"error": type(ex).__name__}
        )

@router.post("/{integration_id}/infer", response_model=InferenceResponse)
async def run_integration_inference(
    integration_id: str,
    req: InferenceRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    item = db.query(Integration).filter(
        Integration.id == integration_id,
        Integration.user_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Integration not found.")
    
    if not item.is_enabled:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Integration is currently disabled.")

    integration_data = {
        "url": item.url,
        "integration_type": item.integration_type,
        "api_key": item.api_key_secret
    }

    result = await inference_engine.execute_inference(
        prompt=req.prompt,
        integration_data=integration_data,
        model_name=req.model or "default",
        mode=req.mode,
        user_max_tokens=req.max_tokens or 1024,
        temperature=req.temperature or 0.7,
        custom_settings=req.custom_settings
    )

    return InferenceResponse(**result)
