"""Pydantic schemas for request/response validation."""
from pydantic import BaseModel, Field
from typing import Optional, Dict, List
from datetime import datetime


# ── Auth ──────────────────────────────────────────
class UserCreate(BaseModel):
    email: str = Field(..., min_length=5, max_length=255)
    password: str = Field(..., min_length=8)  # Increased from 6
    display_name: Optional[str] = None


class UserLogin(BaseModel):
    email: str
    password: str


class UserUpdate(BaseModel):
    display_name: Optional[str] = None
    wants_advice: Optional[bool] = None
    emotion_detection_enabled: Optional[bool] = None

class UserResponse(BaseModel):
    id: int
    email: str
    display_name: Optional[str]
    tier: str
    wants_advice: bool
    emotion_detection_enabled: bool
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ── Journal ──────────────────────────────────────────
class JournalCreate(BaseModel):
    content: str = Field(..., min_length=1, max_length=10000)
    guided_question: Optional[str] = None


class JournalUpdate(BaseModel):
    content: Optional[str] = Field(None, min_length=1, max_length=10000)


class JournalResponse(BaseModel):
    id: int
    content: str
    guided_question: Optional[str]
    word_count: int
    created_at: datetime
    emotion: Optional[Dict] = None
    crisis_support_shown: Optional[bool] = None

    class Config:
        from_attributes = True


# ── Emotions ──────────────────────────────────────────
class EmotionResponse(BaseModel):
    emotions: Dict[str, float]
    dominant_emotion: str
    intensity: float
    confidence_score: float
    detection_method: str
    is_low_confidence: bool
    safe_summary: str
    caveats: List[str] = []


class AnalysisRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=10000)


# ── Insights ──────────────────────────────────────────
class TrendPoint(BaseModel):
    date: str
    emotion: str
    score: float


class InsightResponse(BaseModel):
    period: str
    emotion_distribution: Dict[str, float]
    dominant_emotions: List[str]
    trends: List[Dict]
    patterns: List[str]
    journal_stats: Dict
    ai_mood_reasons: Optional[Dict[str, List[str]]] = None


class ReflectionPrompt(BaseModel):
    prompt: str
    context: Optional[str] = None
    category: str
    is_deep: bool = False


# ── Reflection Summary (replaces "Diagnosis") ─────────────
class ReflectionItem(BaseModel):
    title: str
    body: str
    type: str  # "uplift", "observation", "theme"


class ReflectionSummaryResponse(BaseModel):
    status: str
    message: Optional[str] = None
    emotional_summary: Optional[Dict] = None
    reflections: List[ReflectionItem] = []
    disclaimer: Optional[str] = None

# -- Therapist Sharing ------------------------------------------
class TherapistLinkResponse(BaseModel):
    share_token: Optional[str]
    is_sharing_active: bool

class TherapistInsightsResponse(BaseModel):
    display_name: Optional[str]
    insights: InsightResponse
