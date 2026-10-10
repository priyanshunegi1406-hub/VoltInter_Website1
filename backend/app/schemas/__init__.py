from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel, EmailStr, Field, ConfigDict

# ----------------- Auth Schemas -----------------
class RegisterRequest(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=100)
    password_confirm: str = Field(..., min_length=8, max_length=100)

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: str
    full_name: str
    role: str

class PasswordChangeRequest(BaseModel):
    current_password: str
    new_password: str = Field(..., min_length=8)
    new_password_confirm: str = Field(..., min_length=8)

class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None

class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

# ----------------- Integration Schemas -----------------
class IntegrationCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    category: str = Field("llm_inference", description="llm_inference, api_service, or software_download")
    integration_type: str = Field("local_service", description="local_service, openai_compatible, custom_http, download_link")
    url: str
    description: Optional[str] = None
    is_enabled: bool = True
    allow_localhost: bool = False
    config: Optional[Dict[str, Any]] = Field(default_factory=dict)
    api_key: Optional[str] = None

class IntegrationUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    integration_type: Optional[str] = None
    url: Optional[str] = None
    description: Optional[str] = None
    is_enabled: Optional[bool] = None
    allow_localhost: Optional[bool] = None
    config: Optional[Dict[str, Any]] = None
    api_key: Optional[str] = None

class IntegrationResponse(BaseModel):
    id: str
    name: str
    category: str
    integration_type: str
    url: str
    description: Optional[str]
    is_enabled: bool
    allow_localhost: bool
    config: Dict[str, Any]
    has_api_key: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class TestConnectionResponse(BaseModel):
    success: bool
    status_code: Optional[int] = None
    latency_ms: Optional[float] = None
    message: str
    details: Optional[Dict[str, Any]] = None

class InferenceRequest(BaseModel):
    prompt: str = Field(..., min_length=1)
    model: Optional[str] = "default"
    mode: str = Field("adaptive", description="baseline or adaptive")
    max_tokens: Optional[int] = 1024
    temperature: Optional[float] = 0.7
    custom_settings: Optional[Dict[str, Any]] = None

class InferenceResponse(BaseModel):
    response_text: str
    model: str
    mode: str
    prompt_tokens: int
    completion_tokens: int
    latency_ms: float
    hardware_telemetry: Dict[str, Any]
    controller_decision: Dict[str, Any]
    applied_settings: Dict[str, Any]

# ----------------- Device Schemas -----------------
class DeviceRegisterRequest(BaseModel):
    nickname: str = Field(..., min_length=1, max_length=100)
    os: Optional[str] = "Windows"
    app_version: Optional[str] = "1.0.0"

class DeviceUpdateRequest(BaseModel):
    nickname: Optional[str] = None
    is_active: Optional[bool] = None

class DeviceResponse(BaseModel):
    id: str
    registration_id: str
    nickname: str
    os: str
    app_version: str
    is_active: bool
    is_revoked: bool
    first_registered_at: datetime
    last_seen_at: datetime

    model_config = ConfigDict(from_attributes=True)

class InstallationEventCreate(BaseModel):
    event_type: str = Field(..., description="download, installation, activation, revocation")
    integration_id: Optional[str] = None
    device_registration_id: Optional[str] = None
    details: Optional[Dict[str, Any]] = Field(default_factory=dict)

class InstallationEventResponse(BaseModel):
    id: str
    event_type: str
    verification_status: str
    integration_id: Optional[str]
    device_id: Optional[str]
    details: Dict[str, Any]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

# ----------------- Telemetry & Controller Schemas -----------------
class ControllerSettings(BaseModel):
    mode: str = Field("adaptive", description="baseline or adaptive")
    cpu_pressure_threshold: float = Field(75.0, ge=10.0, le=100.0)
    min_ram_gb: float = Field(2.0, ge=0.5, le=64.0)
    max_concurrent_requests: int = Field(4, ge=1, le=32)
    token_budget: int = Field(1024, ge=32, le=8192)
    request_timeout_seconds: float = Field(30.0, ge=2.0, le=300.0)
    enable_prompt_classification: bool = True
    benchmark_repetitions: int = Field(1, ge=1, le=50)

class TelemetryMetric(BaseModel):
    value: Any
    unit: str
    reading_type: str = Field(..., description="'Measured', 'Estimated', 'Simulated', 'Unavailable'")
    notes: Optional[str] = None

class TelemetryResponse(BaseModel):
    timestamp: datetime
    cpu_percent: TelemetryMetric
    ram_percent: TelemetryMetric
    ram_available_gb: TelemetryMetric
    ram_total_gb: TelemetryMetric
    gpu_percent: TelemetryMetric
    temperature_celsius: TelemetryMetric
    power_watts: TelemetryMetric
    active_requests: int
    queue_length: int
    system_pressure_state: str

# ----------------- Benchmark Schemas -----------------
class BenchmarkCreateRequest(BaseModel):
    integration_id: Optional[str] = None
    model_name: str = "default"
    mode: str = Field("adaptive", description="baseline or adaptive")
    trial_count: int = Field(1, ge=1, le=50)
    warmup_count: int = Field(0, ge=0, le=10)
    prompts: List[str] = Field(..., min_items=1)
    meter_start_wh: Optional[float] = None
    meter_end_wh: Optional[float] = None
    controller_settings: Optional[ControllerSettings] = None

class BenchmarkResultResponse(BaseModel):
    id: str
    run_id: str
    prompt_id: str
    prompt_text: Optional[str]
    trial_number: int
    latency_ms: float
    input_tokens: int
    output_tokens: int
    hardware_metrics: Dict[str, Any]
    meter_start_wh: Optional[float]
    meter_end_wh: Optional[float]
    energy_joules: Optional[float]
    idle_adjusted_joules: Optional[float]
    energy_reading_type: str
    response_text: Optional[str]
    quality_score: Optional[float]
    error_message: Optional[str]
    controller_decision: Dict[str, Any]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

class BenchmarkRunResponse(BaseModel):
    id: str
    model_name: str
    mode: str
    status: str
    trial_count: int
    warmup_count: int
    config: Dict[str, Any]
    summary_metrics: Dict[str, Any]
    started_at: datetime
    completed_at: Optional[datetime]
    results_count: int = 0

    model_config = ConfigDict(from_attributes=True)

class DashboardSummaryResponse(BaseModel):
    total_devices: int
    active_devices: int
    total_benchmarks: int
    baseline_energy_joules: Optional[float]
    adaptive_energy_joules: Optional[float]
    energy_saved_percent: Optional[float]
    energy_diff_joules: Optional[float]
    average_latency_ms: Optional[float]
    recent_activity: List[Dict[str, Any]]
    hardware_status: Dict[str, Any]

class AdminSummaryResponse(BaseModel):
    total_users: int
    total_devices: int
    verified_installations: int
    verified_activations: int
    total_integrations: int
    total_benchmarks: int
    service_health: Dict[str, Any]
    recent_errors: List[Dict[str, Any]]
