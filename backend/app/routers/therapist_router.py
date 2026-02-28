"""Therapist integration API router."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
import secrets
import logging

from ..database import get_db
from ..models import User
from ..schemas import TherapistLinkResponse, TherapistInsightsResponse
from ..auth import get_current_user
from .insights_router import _get_records_for_period
from ..ml.trend_analyzer import (
    compute_emotion_distribution,
    detect_trends,
    detect_behavioral_patterns,
    generate_journal_stats,
)
from ..ml.mood_reasons import extract_mood_reasons

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/therapist", tags=["Therapist Connectivity"])

@router.post("/generate-link", response_model=TherapistLinkResponse)
def generate_therapist_link(
    active: bool = True,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Enable data sharing and generate a secure token for a clinician."""
    if active and not current_user.therapist_share_token:
        current_user.therapist_share_token = secrets.token_urlsafe(32)
    
    current_user.is_sharing_active = active
    db.commit()

    return TherapistLinkResponse(
        share_token=current_user.therapist_share_token if current_user.is_sharing_active else None,
        is_sharing_active=current_user.is_sharing_active,
    )

@router.get("/status", response_model=TherapistLinkResponse)
def get_sharing_status(
    current_user: User = Depends(get_current_user),
):
    """Get the current sharing status and token."""
    return TherapistLinkResponse(
        share_token=current_user.therapist_share_token if current_user.is_sharing_active else None,
        is_sharing_active=current_user.is_sharing_active,
    )

@router.get("/insights/{token}", response_model=TherapistInsightsResponse)
def get_therapist_insights(token: str, db: Session = Depends(get_db)):
    """Fetch read-only insights for a clinician using a sharing token.
    Does NOT return raw journal text for privacy."""
    try:
        user = db.query(User).filter(User.therapist_share_token == token, User.is_sharing_active == True).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Invalid or expired sharing token."
            )

        # Re-use insights logic but restrict to monthly
        user_id = user.id
        period = "monthly"
        days = 30

        emotion_records, entries = _get_records_for_period(db, user_id, days)

        emotion_distribution = compute_emotion_distribution(emotion_records)
        dominant_emotions = sorted(
            emotion_distribution.keys(),
            key=lambda k: emotion_distribution[k],
            reverse=True
        )[:3]

        trends = detect_trends(emotion_records)
        patterns = detect_behavioral_patterns(entries)
        journal_stats = generate_journal_stats(entries)

        # --- Local AI: Mood Reasons ---
        # Convert ORM objects to dicts for the mood_reasons module
        entry_dicts = []
        for e in entries:
            entry_dicts.append({
                "content": e.content if hasattr(e, "content") else "",
                "created_at": e.created_at if hasattr(e, "created_at") else "",
                "embedding": e.embedding if hasattr(e, "embedding") else [],
            })
        record_dicts = []
        for r in emotion_records:
            record_dicts.append({
                "emotions": r.emotions if hasattr(r, "emotions") else {},
                "created_at": r.created_at if hasattr(r, "created_at") else "",
            })

        ai_mood_reasons = {}
        try:
            ai_mood_reasons = extract_mood_reasons(entry_dicts, record_dicts)
        except Exception as ai_err:
            logger.warning(f"AI mood reasons extraction failed (non-fatal): {ai_err}")

        return {
            "display_name": user.display_name or "Anonymous Client",
            "insights": {
                "period": period,
                "emotion_distribution": emotion_distribution,
                "dominant_emotions": dominant_emotions,
                "trends": trends,
                "patterns": patterns,
                "journal_stats": journal_stats,
                "ai_mood_reasons": ai_mood_reasons,
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        logger.error(f"Therapist insights failed: {error_trace}")
        raise HTTPException(status_code=500, detail=str(error_trace))
