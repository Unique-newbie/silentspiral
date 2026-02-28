"""Silent Spiral — FastAPI Application Entry Point.

A personal mental-state awareness companion.
NOT a therapy, diagnostic, or medical application.
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import time

from .database import engine, Base
from .safety import DISCLAIMER
from .routers import auth_router, journal_router, analysis_router, insights_router, subscription_router, therapist_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup/shutdown lifecycle."""
    # Create database tables
    Base.metadata.create_all(bind=engine)

    # Lightweight migrations for SQLite
    from sqlalchemy import inspect, text
    inspector = inspect(engine)
    user_columns = [c["name"] for c in inspector.get_columns("users")]

    migrations_applied = []
    with engine.connect() as conn:
        if "wants_advice" not in user_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN wants_advice BOOLEAN DEFAULT 0"))
            migrations_applied.append("wants_advice")

        if "emotion_detection_enabled" not in user_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN emotion_detection_enabled BOOLEAN DEFAULT 1"))
            migrations_applied.append("emotion_detection_enabled")

        # JournalEntry new columns
        je_columns = [c["name"] for c in inspector.get_columns("journal_entries")]
        if "embedding" not in je_columns:
            conn.execute(text("ALTER TABLE journal_entries ADD COLUMN embedding JSON"))
            migrations_applied.append("embedding")
            
        if "word_count" not in je_columns:
            conn.execute(text("ALTER TABLE journal_entries ADD COLUMN word_count INTEGER DEFAULT 0"))
            migrations_applied.append("word_count")

        # EmotionRecord new columns
        er_columns = [c["name"] for c in inspector.get_columns("emotion_records")]
        if "confidence_score" not in er_columns:
            conn.execute(text("ALTER TABLE emotion_records ADD COLUMN confidence_score FLOAT DEFAULT 0.0"))
            migrations_applied.append("confidence_score")

        if "detection_method" not in er_columns:
            conn.execute(text("ALTER TABLE emotion_records ADD COLUMN detection_method VARCHAR(20) DEFAULT 'transformer'"))
            migrations_applied.append("detection_method")

        if "user_feedback_accurate" not in er_columns:
            conn.execute(text("ALTER TABLE emotion_records ADD COLUMN user_feedback_accurate BOOLEAN"))
            migrations_applied.append("user_feedback_accurate")

        # Stripe columns
        if "stripe_customer_id" not in user_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN stripe_customer_id VARCHAR"))
            migrations_applied.append("stripe_customer_id")
        
        if "stripe_subscription_id" not in user_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN stripe_subscription_id VARCHAR"))
            migrations_applied.append("stripe_subscription_id")

        if "subscription_status" not in user_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN subscription_status VARCHAR"))
            migrations_applied.append("subscription_status")

        if "therapist_share_token" not in user_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN therapist_share_token VARCHAR(255)"))
            migrations_applied.append("therapist_share_token")

        if "is_sharing_active" not in user_columns:
            conn.execute(text("ALTER TABLE users ADD COLUMN is_sharing_active BOOLEAN DEFAULT 0"))
            migrations_applied.append("is_sharing_active")

        if migrations_applied:
            conn.commit()
            print(f"[*] Migration: added columns {', '.join(migrations_applied)}")

    print("[*] Silent Spiral -- Database initialized")
    print("[*] Loading ML models (first request may take a moment)...")
    yield
    print("[*] Silent Spiral -- Shutting down")


app = FastAPI(
    title="Silent Spiral",
    description=(
        "A personal mental-state awareness companion. "
        "Provides journaling, emotion awareness, and gentle reflection prompts. "
        f"\n\n**Disclaimer**: {DISCLAIMER}"
    ),
    version="2.0.0",
    lifespan=lifespan,
)

# ── CORS ──────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Rate limiting middleware ──────────────────────────
request_counts: dict = {}
auth_request_counts: dict = {}

@app.middleware("http")
async def rate_limit_middleware(request: Request, call_next):
    """Rate limiting: 100 req/min general, 10 req/min for auth endpoints."""
    client_ip = request.client.host if request.client else "unknown"
    now = time.time()
    path = request.url.path

    # Stricter rate limiting for auth endpoints
    if path.startswith("/auth"):
        window = 60
        max_requests = 10

        if client_ip not in auth_request_counts:
            auth_request_counts[client_ip] = []

        auth_request_counts[client_ip] = [
            t for t in auth_request_counts[client_ip] if now - t < window
        ]

        if len(auth_request_counts[client_ip]) >= max_requests:
            return JSONResponse(
                status_code=429,
                content={"detail": "Too many authentication attempts. Please wait a minute."},
            )
        auth_request_counts[client_ip].append(now)

    # General rate limiting
    window = 60
    max_requests = 100

    if client_ip not in request_counts:
        request_counts[client_ip] = []

    request_counts[client_ip] = [
        t for t in request_counts[client_ip] if now - t < window
    ]

    if len(request_counts[client_ip]) >= max_requests:
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please slow down."},
        )

    request_counts[client_ip].append(now)
    response = await call_next(request)
    return response


# ── Mount Routers ──────────────────────────────────────────
app.include_router(auth_router.router)
app.include_router(journal_router.router)
app.include_router(analysis_router.router)
app.include_router(insights_router.router)
app.include_router(subscription_router.router)
app.include_router(therapist_router.router)


# ── Root & Health ──────────────────────────────────────────
@app.get("/")
def root():
    return {
        "name": "Silent Spiral",
        "tagline": "Your personal awareness companion",
        "version": "2.0.0",
        "disclaimer": DISCLAIMER,
        "docs": "/docs",
    }


@app.get("/health")
def health_check():
    return {"status": "ok", "service": "silent-spiral-api"}
