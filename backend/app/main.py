from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.security import get_password_hash
from app.db.database import engine, Base, SessionLocal
from app.models import User
from app.routers import (
    auth,
    users,
    integrations,
    devices,
    telemetry,
    benchmarks,
    dashboard,
    admin
)

# Initialize database schema
Base.metadata.create_all(bind=engine)

def seed_default_admin():
    """Ensure a default admin account exists for setup and administration."""
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.email == settings.DEFAULT_ADMIN_EMAIL.lower()).first()
        if not admin_user:
            admin_user = User(
                email=settings.DEFAULT_ADMIN_EMAIL.lower(),
                full_name=settings.DEFAULT_ADMIN_NAME,
                hashed_password=get_password_hash(settings.DEFAULT_ADMIN_PASSWORD),
                role="admin",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            print(f"[VoltInfer] Default admin seeded: {settings.DEFAULT_ADMIN_EMAIL}")
    except Exception as e:
        print(f"[VoltInfer] Admin seeding warning: {e}")
    finally:
        db.close()

seed_default_admin()

app = FastAPI(
    title="VoltInfer Full-Stack Platform API",
    description="Secure hardware-aware, adaptive LLM inference, activation tracking, and energy benchmarking platform.",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Enable CORS for frontend applications
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
app.include_router(auth.router, prefix="/api")
app.include_router(users.router, prefix="/api")
app.include_router(integrations.router, prefix="/api")
app.include_router(devices.router, prefix="/api")
app.include_router(telemetry.router, prefix="/api")
app.include_router(benchmarks.router, prefix="/api")
app.include_router(dashboard.router, prefix="/api")
app.include_router(admin.router, prefix="/api")

@app.get("/api/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "VoltInfer Platform",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=settings.DEBUG)
