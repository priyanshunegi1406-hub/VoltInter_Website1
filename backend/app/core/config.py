import os
from pydantic import BaseModel

class Settings(BaseModel):
    PROJECT_NAME: str = "VoltInfer Platform"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEBUG: bool = os.getenv("DEBUG", "true").lower() == "true"
    
    # Security
    SECRET_KEY: str = os.getenv("SECRET_KEY", "voltinfer-super-secret-key-change-in-production-2026")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Database
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./voltinfer.db")
    
    # Default Admin
    DEFAULT_ADMIN_EMAIL: str = os.getenv("DEFAULT_ADMIN_EMAIL", "admin@voltinfer.internal")
    DEFAULT_ADMIN_PASSWORD: str = os.getenv("DEFAULT_ADMIN_PASSWORD", "AdminSecurePassword123!")
    DEFAULT_ADMIN_NAME: str = os.getenv("DEFAULT_ADMIN_NAME", "System Administrator")
    
    # Adaptive Controller Defaults
    DEFAULT_CPU_PRESSURE_THRESHOLD: float = 75.0
    DEFAULT_MIN_RAM_GB: float = 2.0
    MAX_CONCURRENT_REQUESTS: int = 4
    DEFAULT_TOKEN_BUDGET: int = 1024
    DEFAULT_REQUEST_TIMEOUT_SECONDS: float = 30.0

settings = Settings()

