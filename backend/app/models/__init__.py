import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey, Text, Float, Integer, JSON
from sqlalchemy.orm import relationship
from app.db.database import Base

def generate_uuid() -> str:
    return str(uuid.uuid4())

def utc_now() -> datetime:
    return datetime.now(timezone.utc)

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    full_name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(50), default="user", nullable=False)  # 'user' or 'admin'
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    # Relationships
    integrations = relationship("Integration", back_populates="owner", cascade="all, delete-orphan")
    devices = relationship("Device", back_populates="owner", cascade="all, delete-orphan")
    benchmark_runs = relationship("BenchmarkRun", back_populates="owner", cascade="all, delete-orphan")
    installation_events = relationship("InstallationEvent", back_populates="user", cascade="all, delete-orphan")


class Integration(Base):
    __tablename__ = "integrations"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(255), nullable=False)
    category = Column(String(100), default="llm_inference", nullable=False)  # 'llm_inference', 'api_service', 'software_download'
    integration_type = Column(String(100), default="local_service", nullable=False)  # 'local_service', 'openai_compatible', 'custom_http', 'download_link'
    url = Column(String(1024), nullable=False)
    description = Column(Text, nullable=True)
    is_enabled = Column(Boolean, default=True, nullable=False)
    allow_localhost = Column(Boolean, default=False, nullable=False)
    
    # Non-secret config & credentials reference
    config = Column(JSON, default=dict, nullable=False)
    # Stored secret (like API key) masked in responses
    api_key_hash_or_masked = Column(String(255), nullable=True)
    # Stored actual encrypted or protected secret value for proxying
    api_key_secret = Column(String(512), nullable=True)

    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now, nullable=False)

    owner = relationship("User", back_populates="integrations")
    benchmark_runs = relationship("BenchmarkRun", back_populates="integration")
    events = relationship("InstallationEvent", back_populates="integration")


class Device(Base):
    __tablename__ = "devices"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    registration_id = Column(String(64), unique=True, index=True, nullable=False)  # random registration token
    nickname = Column(String(255), nullable=False)
    os = Column(String(100), default="Unknown", nullable=False)
    app_version = Column(String(50), default="1.0.0", nullable=False)
    
    is_active = Column(Boolean, default=True, nullable=False)
    is_revoked = Column(Boolean, default=False, nullable=False)
    
    first_registered_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    last_seen_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    owner = relationship("User", back_populates="devices")
    events = relationship("InstallationEvent", back_populates="device")


class InstallationEvent(Base):
    __tablename__ = "installation_events"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    integration_id = Column(String(36), ForeignKey("integrations.id", ondelete="SET NULL"), nullable=True)
    device_id = Column(String(36), ForeignKey("devices.id", ondelete="SET NULL"), nullable=True)
    
    event_type = Column(String(50), nullable=False)  # 'download', 'installation', 'activation', 'revocation'
    verification_status = Column(String(50), default="unverified", nullable=False)  # 'verified', 'unverified', 'pending'
    details = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    user = relationship("User", back_populates="installation_events")
    integration = relationship("Integration", back_populates="events")
    device = relationship("Device", back_populates="events")


class BenchmarkRun(Base):
    __tablename__ = "benchmark_runs"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False, index=True)
    integration_id = Column(String(36), ForeignKey("integrations.id", ondelete="SET NULL"), nullable=True)
    model_name = Column(String(255), default="default", nullable=False)
    mode = Column(String(50), default="adaptive", nullable=False)  # 'baseline' or 'adaptive'
    
    status = Column(String(50), default="pending", nullable=False)  # 'pending', 'running', 'completed', 'stopped', 'failed'
    trial_count = Column(Integer, default=1, nullable=False)
    warmup_count = Column(Integer, default=0, nullable=False)
    
    config = Column(JSON, default=dict, nullable=False)
    summary_metrics = Column(JSON, default=dict, nullable=False)

    started_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
    completed_at = Column(DateTime(timezone=True), nullable=True)

    owner = relationship("User", back_populates="benchmark_runs")
    integration = relationship("Integration", back_populates="benchmark_runs")
    results = relationship("BenchmarkResult", back_populates="run", cascade="all, delete-orphan")


class BenchmarkResult(Base):
    __tablename__ = "benchmark_results"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    run_id = Column(String(36), ForeignKey("benchmark_runs.id", ondelete="CASCADE"), nullable=False, index=True)
    prompt_id = Column(String(100), nullable=False)
    prompt_text = Column(Text, nullable=True)
    trial_number = Column(Integer, default=1, nullable=False)
    
    latency_ms = Column(Float, nullable=False)
    input_tokens = Column(Integer, default=0, nullable=False)
    output_tokens = Column(Integer, default=0, nullable=False)
    
    # Telemetry observations during run
    hardware_metrics = Column(JSON, default=dict, nullable=False)
    
    # External power-meter or measured energy
    meter_start_wh = Column(Float, nullable=True)
    meter_end_wh = Column(Float, nullable=True)
    energy_joules = Column(Float, nullable=True)
    idle_adjusted_joules = Column(Float, nullable=True)
    energy_reading_type = Column(String(50), default="Unavailable", nullable=False)  # 'Measured', 'Estimated', 'Simulated', 'Unavailable'
    
    # Output response
    response_text = Column(Text, nullable=True)
    quality_score = Column(Float, nullable=True)  # Answer-quality evaluation
    error_message = Column(Text, nullable=True)
    controller_decision = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)

    run = relationship("BenchmarkRun", back_populates="results")


class SystemLog(Base):
    __tablename__ = "system_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid, index=True)
    user_id = Column(String(36), nullable=True)
    level = Column(String(20), default="info", nullable=False)  # 'info', 'warn', 'error'
    action = Column(String(100), nullable=False)
    message = Column(Text, nullable=False)
    details = Column(JSON, default=dict, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utc_now, nullable=False)
