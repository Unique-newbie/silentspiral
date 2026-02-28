"""SQLAlchemy ORM models for Silent Spiral."""
from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey, JSON, Enum as SAEnum, Boolean
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
import enum

from .database import Base


class UserTier(str, enum.Enum):
    FREE = "free"
    PREMIUM = "premium"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    display_name = Column(String(100), nullable=True)
    tier = Column(String(20), default=UserTier.FREE.value)
    stripe_customer_id = Column(String(255), unique=True, index=True, nullable=True)
    stripe_subscription_id = Column(String(255), unique=True, index=True, nullable=True)
    subscription_status = Column(String(50), nullable=True)
    wants_advice = Column(Boolean, default=False)
    emotion_detection_enabled = Column(Boolean, default=True)
    therapist_share_token = Column(String(255), unique=True, index=True, nullable=True)
    is_sharing_active = Column(Boolean, default=False)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    journal_entries = relationship("JournalEntry", back_populates="user", cascade="all, delete-orphan")
    emotion_records = relationship("EmotionRecord", back_populates="user", cascade="all, delete-orphan")


class JournalEntry(Base):
    __tablename__ = "journal_entries"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content = Column(Text, nullable=False)
    guided_question = Column(Text, nullable=True)
    word_count = Column(Integer, default=0)
    embedding = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="journal_entries")
    emotion_record = relationship("EmotionRecord", back_populates="journal_entry", uselist=False, cascade="all, delete-orphan")


class EmotionRecord(Base):
    __tablename__ = "emotion_records"

    id = Column(Integer, primary_key=True, index=True)
    entry_id = Column(Integer, ForeignKey("journal_entries.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    emotions = Column(JSON, nullable=False)        # {"joy": 0.8, "sadness": 0.1, ...}
    dominant_emotion = Column(String(50), nullable=False)
    intensity = Column(Float, default=0.0)           # 0-10 expression strength
    confidence_score = Column(Float, default=0.0)    # ML confidence (0-1)
    detection_method = Column(String(20), default="transformer")  # "transformer" or "lexicon"
    raw_scores = Column(JSON, nullable=True)
    user_feedback_accurate = Column(Boolean, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    journal_entry = relationship("JournalEntry", back_populates="emotion_record")
    user = relationship("User", back_populates="emotion_records")


class TrendSnapshot(Base):
    __tablename__ = "trend_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    period = Column(String(20), nullable=False)  # "weekly" or "monthly"
    summary = Column(JSON, nullable=False)
    patterns = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
