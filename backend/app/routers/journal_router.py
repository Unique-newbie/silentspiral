"""Journal CRUD API router."""
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timezone

from ..database import get_db
from ..models import User, JournalEntry, EmotionRecord
from ..schemas import JournalCreate, JournalUpdate, JournalResponse
from ..auth import get_current_user
from ..ml.emotion_detector import detect_with_metadata
from ..ml.intensity import compute_intensity
from ..safety import generate_safe_summary, detect_crisis_content
from ..ml.semantic_search import generate_embedding

router = APIRouter(prefix="/journals", tags=["Journals"])


def _build_emotion_data(emotion_record, confidence: float = 1.0):
    """Build emotion response dict from an EmotionRecord."""
    if not emotion_record:
        return None
    return {
        "emotions": emotion_record.emotions,
        "dominant_emotion": emotion_record.dominant_emotion,
        "intensity": emotion_record.intensity,
        "confidence_score": getattr(emotion_record, "confidence_score", 0.0) or 0.0,
        "detection_method": getattr(emotion_record, "detection_method", "transformer") or "transformer",
        "summary": generate_safe_summary(
            emotion_record.dominant_emotion,
            emotion_record.intensity,
            confidence,
        ),
    }


@router.post("/", response_model=JournalResponse, status_code=status.HTTP_201_CREATED)
def create_journal_entry(
    entry_data: JournalCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a new journal entry with automatic emotion analysis.
    
    Respects user's emotion_detection_enabled setting.
    Checks for crisis keywords and includes crisis_support_shown flag.
    """
    word_count = len(entry_data.content.split())

    # Create journal entry
    entry = JournalEntry(
        user_id=current_user.id,
        content=entry_data.content,
        guided_question=entry_data.guided_question,
        word_count=word_count,
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)

    # Check for crisis keywords (static, no prediction/scoring)
    crisis_detected = detect_crisis_content(entry_data.content)

    # Respect emotion detection opt-out
    emotion_data = None
    if getattr(current_user, 'emotion_detection_enabled', True):
        # Run emotion detection
        analysis = detect_with_metadata(entry_data.content)
        intensity = compute_intensity(entry_data.content, analysis["emotions"])
        confidence = analysis.get("confidence_score", 0.0)

        emotion_record = EmotionRecord(
            entry_id=entry.id,
            user_id=current_user.id,
            emotions=analysis["emotions"],
            dominant_emotion=analysis["dominant_emotion"],
            intensity=intensity,
            confidence_score=confidence,
            detection_method=analysis.get("method", "transformer"),
            raw_scores=analysis,
        )
        db.add(emotion_record)
        db.commit()
        db.refresh(emotion_record)

        emotion_data = {
            "emotions": emotion_record.emotions,
            "dominant_emotion": emotion_record.dominant_emotion,
            "intensity": emotion_record.intensity,
            "confidence_score": confidence,
            "detection_method": emotion_record.detection_method,
            "is_low_confidence": analysis.get("is_low_confidence", False),
            "caveats": analysis.get("caveats", []),
            "summary": generate_safe_summary(
                emotion_record.dominant_emotion,
                emotion_record.intensity,
                confidence,
            ),
        }

    # Generate semantic embedding (non-blocking in a real system, but simple sequential here)
    try:
        embedding = generate_embedding(entry_data.content)
        if embedding:
            entry.embedding = embedding
            db.commit()
    except Exception as e:
        import logging
        logging.getLogger(__name__).error(f"Failed to generate embedding: {e}")

    return JournalResponse(
        id=entry.id,
        content=entry.content,
        guided_question=entry.guided_question,
        word_count=entry.word_count,
        created_at=entry.created_at,
        emotion=emotion_data,
        crisis_support_shown=crisis_detected,
    )


@router.get("/", response_model=List[JournalResponse])
def list_journal_entries(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List journal entries for the current user (newest first)."""
    entries = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == current_user.id)
        .order_by(JournalEntry.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    results = []
    for entry in entries:
        emotion_data = _build_emotion_data(entry.emotion_record)
        results.append(JournalResponse(
            id=entry.id,
            content=entry.content,
            guided_question=entry.guided_question,
            word_count=entry.word_count,
            created_at=entry.created_at,
            emotion=emotion_data,
        ))

    return results


@router.get("/on-this-day", response_model=list[JournalResponse])
def get_on_this_day_entries(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get entries from exactly 1 month, 6 months, or 1 year ago."""
    from datetime import date
    from dateutil.relativedelta import relativedelta
    
    today = date.today()
    target_dates = [
        today - relativedelta(months=1),
        today - relativedelta(months=6),
        today - relativedelta(years=1),
    ]
    
    from sqlalchemy import func
    
    entries = (
        db.query(JournalEntry)
        .filter(
            JournalEntry.user_id == current_user.id,
            func.date(JournalEntry.created_at).in_([d.isoformat() for d in target_dates])
        )
        .order_by(JournalEntry.created_at.desc())
        .all()
    )
    
    results = []
    for entry in entries:
        emotion_data = _build_emotion_data(entry.emotion_record)
        results.append(JournalResponse(
            id=entry.id,
            content=entry.content,
            guided_question=entry.guided_question,
            word_count=entry.word_count,
            created_at=entry.created_at,
            emotion=emotion_data,
        ))

    return results



@router.get("/{entry_id}", response_model=JournalResponse)
def get_journal_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get a specific journal entry."""
    entry = (
        db.query(JournalEntry)
        .filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")

    emotion_data = _build_emotion_data(entry.emotion_record)

    return JournalResponse(
        id=entry.id,
        content=entry.content,
        guided_question=entry.guided_question,
        word_count=entry.word_count,
        created_at=entry.created_at,
        emotion=emotion_data,
    )


@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_journal_entry(
    entry_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a journal entry."""
    entry = (
        db.query(JournalEntry)
        .filter(JournalEntry.id == entry_id, JournalEntry.user_id == current_user.id)
        .first()
    )
    if not entry:
        raise HTTPException(status_code=404, detail="Entry not found")

    db.delete(entry)
    db.commit()
