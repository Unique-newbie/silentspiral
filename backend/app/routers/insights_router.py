"""Insights & Reflection API router."""
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta, timezone

from ..database import get_db
from ..models import User, JournalEntry, EmotionRecord
from ..schemas import InsightResponse, ReflectionPrompt
from ..auth import get_current_user
from ..ml.trend_analyzer import (
    compute_emotion_distribution,
    detect_trends,
    detect_behavioral_patterns,
    generate_journal_stats,
)
from ..ml.prompt_generator import generate_prompts, get_guided_question
from ..ml.semantic_search import extract_semantic_themes

router = APIRouter(prefix="/insights", tags=["Insights"])


def _get_records_for_period(db: Session, user_id: int, days: int):
    """Helper: get emotion records and journal entries for a time period."""
    cutoff = datetime.now(timezone.utc) - timedelta(days=days)
    
    emotion_records = (
        db.query(EmotionRecord)
        .filter(EmotionRecord.user_id == user_id, EmotionRecord.created_at >= cutoff)
        .order_by(EmotionRecord.created_at.asc())
        .all()
    )
    journal_entries = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == user_id, JournalEntry.created_at >= cutoff)
        .order_by(JournalEntry.created_at.asc())
        .all()
    )
    return emotion_records, journal_entries


@router.get("/weekly", response_model=InsightResponse)
def get_weekly_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get weekly emotion insights and trends."""
    emotion_records, journal_entries = _get_records_for_period(db, current_user.id, 7)

    distribution = compute_emotion_distribution(emotion_records)
    trends = detect_trends(emotion_records)
    patterns = detect_behavioral_patterns(journal_entries)
    stats = generate_journal_stats(journal_entries)

    # Get dominant emotions (top 3)
    sorted_emotions = sorted(distribution.items(), key=lambda x: x[1], reverse=True)
    dominant = [e[0] for e in sorted_emotions[:3] if e[1] > 0.1]

    return InsightResponse(
        period="weekly",
        emotion_distribution=distribution,
        dominant_emotions=dominant,
        trends=trends,
        patterns=patterns,
        journal_stats=stats,
    )


@router.get("/monthly", response_model=InsightResponse)
def get_monthly_insights(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get monthly emotion insights and trends (premium feature)."""
    from fastapi import HTTPException
    
    if current_user.tier != "premium":
        raise HTTPException(
            status_code=403,
            detail="Monthly insights require a Premium subscription."
        )

    emotion_records, journal_entries = _get_records_for_period(db, current_user.id, 30)

    distribution = compute_emotion_distribution(emotion_records)
    trends = detect_trends(emotion_records)
    patterns = detect_behavioral_patterns(journal_entries)
    stats = generate_journal_stats(journal_entries)

    sorted_emotions = sorted(distribution.items(), key=lambda x: x[1], reverse=True)
    dominant = [e[0] for e in sorted_emotions[:3] if e[1] > 0.1]

    return InsightResponse(
        period="monthly",
        emotion_distribution=distribution,
        dominant_emotions=dominant,
        trends=trends,
        patterns=patterns,
        journal_stats=stats,
    )


@router.get("/prompts", response_model=List[ReflectionPrompt])
def get_reflection_prompts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get personalized reflection prompts based on recent emotional patterns."""
    # Get recent emotion data
    emotion_records, journal_entries = _get_records_for_period(db, current_user.id, 7)

    # Determine dominant emotion from recent entries
    dominant_emotion = None
    if emotion_records:
        distribution = compute_emotion_distribution(emotion_records)
        if distribution:
            dominant_emotion = max(distribution, key=distribution.get)

    trends = detect_trends(emotion_records) if emotion_records else []
    patterns = detect_behavioral_patterns(journal_entries) if journal_entries else []

    is_premium = current_user.tier == "premium"
    prompts = generate_prompts(
        dominant_emotion=dominant_emotion,
        trends=trends,
        patterns=patterns,
        is_premium=is_premium,
    )

    return [ReflectionPrompt(**p) for p in prompts]


@router.get("/trends")
def get_emotion_trends(
    period: str = Query("week", regex="^(week|month)$"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get emotion trends for a period (used by dashboard).
    Returns: total_entries, average_intensity, dominant_emotion,
    emotion_frequency, trends, behavioral_signals."""
    days = 7 if period == "week" else 30
    emotion_records, journal_entries = _get_records_for_period(db, current_user.id, days)

    if not emotion_records:
        return {
            "period": period,
            "total_entries": 0,
            "average_intensity": 0,
            "dominant_emotion": "neutral",
            "emotion_frequency": {},
            "trends": [],
            "behavioral_signals": [],
        }

    distribution = compute_emotion_distribution(emotion_records)
    raw_trends = detect_trends(emotion_records)
    patterns = detect_behavioral_patterns(journal_entries)

    # Compute frequency counts (not proportions)
    emotion_frequency: dict = {}
    for rec in emotion_records:
        em = rec.dominant_emotion
        emotion_frequency[em] = emotion_frequency.get(em, 0) + 1

    # Average intensity
    avg_intensity = sum(r.intensity for r in emotion_records) / len(emotion_records)

    # Dominant emotion
    dominant = max(emotion_frequency, key=emotion_frequency.get) if emotion_frequency else "neutral"

    # Map trend objects
    trend_items = []
    for t in raw_trends:
        trend_items.append({
            "emotion": t.get("emotion", ""),
            "direction": t.get("direction", "stable"),
            "description": t.get("insight", t.get("description", "")),
        })

    # Timeline data for charts
    timeline = []
    for r in emotion_records:
        timeline.append({
            "date": r.created_at.isoformat(),
            "intensity": r.intensity,
            "emotion": r.dominant_emotion
        })

    return {
        "period": period,
        "total_entries": len(journal_entries),
        "average_intensity": round(avg_intensity, 1),
        "dominant_emotion": dominant,
        "emotion_frequency": emotion_frequency,
        "trends": trend_items,
        "behavioral_signals": patterns,
        "timeline": timeline,
    }


@router.get("/guided-question")
def get_guided_journaling_question():
    """Get a random guided journaling question."""
    return get_guided_question()


@router.get("/activity-map")
def get_activity_map(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get daily entry counts and streak stats for the heatmap."""
    from datetime import date, timedelta
    
    entries = db.query(JournalEntry).filter(JournalEntry.user_id == current_user.id).order_by(JournalEntry.created_at.desc()).all()
    
    heatmap = {}
    active_days = set()
    
    for entry in entries:
        dt = entry.created_at.date()
        date_str = dt.isoformat()
        heatmap[date_str] = heatmap.get(date_str, 0) + 1
        active_days.add(dt)
        
    sorted_days = sorted(list(active_days), reverse=True)
    
    current_streak = 0
    longest_streak = 0
    
    if sorted_days:
        # Calculate current streak
        today = date.today()
        yesterday = today - timedelta(days=1)
        
        last_active = sorted_days[0]
        if last_active in (today, yesterday):
            current_streak = 1
            curr_date = last_active
            for d in sorted_days[1:]:
                if d == curr_date - timedelta(days=1):
                    current_streak += 1
                    curr_date = d
                else:
                    break
                    
        # Calculate longest streak
        temp_streak = 1
        longest_streak = 1
        for i in range(len(sorted_days) - 1):
            if sorted_days[i+1] == sorted_days[i] - timedelta(days=1):
                temp_streak += 1
            else:
                if temp_streak > longest_streak:
                    longest_streak = temp_streak
                temp_streak = 1
        if temp_streak > longest_streak:
            longest_streak = temp_streak

    return {
        "heatmap": heatmap,
        "current_streak": current_streak,
        "longest_streak": longest_streak,
        "total_days": len(active_days)
    }


@router.get("/reflection-summary")
def get_reflection_summary(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get an observational reflection summary based on recent emotional patterns.

    Only available when the user has opted in via wants_advice setting.
    This is NOT a diagnosis. It is a collection of observations about
    the user's written emotional expression, framed as reflections.
    """
    from fastapi import HTTPException
    
    if not current_user.wants_advice:
        raise HTTPException(
            status_code=403,
            detail="Reflection summaries are not enabled. Enable them in Settings.",
        )
    
    # Gather 30 days of data for comprehensive analysis
    emotion_records, journal_entries = _get_records_for_period(db, current_user.id, 30)
    
    if not emotion_records or len(emotion_records) < 2:
        return {
            "status": "insufficient_data",
            "message": "Write at least 2 journal entries to see your first reflection summary.",
            "reflections": [],
            "emotional_summary": None,
        }
    
    distribution = compute_emotion_distribution(emotion_records)
    patterns = detect_behavioral_patterns(journal_entries)
    trends = detect_trends(emotion_records)
    
    # Compute averages
    avg_intensity = sum(r.intensity for r in emotion_records) / len(emotion_records)
    sorted_emotions = sorted(distribution.items(), key=lambda x: x[1], reverse=True)
    dominant = sorted_emotions[0][0] if sorted_emotions else "neutral"
    secondary = sorted_emotions[1][0] if len(sorted_emotions) > 1 else None
    
    # Build observational reflections — NO advice, NO prescriptions
    reflection_items = []
    
    # Dominant emotion observation (purely observational, question-based)
    emotion_observations = {
        "joy": {
            "title": "Positivity in Your Writing",
            "body": "Your recent entries have carried a noticeable sense of positivity and lightness. What has been contributing to this?",
            "type": "uplift",
        },
        "sadness": {
            "title": "A Reflective Tone",
            "body": "Your writing has carried a more reflective or heavier tone recently. Would you like to sit with that and explore what's behind it?",
            "type": "observation",
        },
        "anger": {
            "title": "Intensity in Your Entries",
            "body": "There has been more intensity and frustration coming through in your recent writing. What feels most present right now?",
            "type": "observation",
        },
        "fear": {
            "title": "A Sense of Unease",
            "body": "Feelings of unease or worry have been more present in your recent entries. What feels most uncertain for you right now?",
            "type": "observation",
        },
        "surprise": {
            "title": "The Unexpected",
            "body": "A sense of the unexpected has been present in your recent writing. How are you processing these changes?",
            "type": "observation",
        },
        "disgust": {
            "title": "Discomfort in Your Reflections",
            "body": "Some discomfort has been showing up in your writing. Is there something here you'd like to explore further?",
            "type": "observation",
        },
        "neutral": {
            "title": "Steady Tone",
            "body": "Your emotional expression has been relatively steady. Is this a restful kind of calm, or something else?",
            "type": "observation",
        },
    }
    
    if dominant in emotion_observations:
        reflection_items.append(emotion_observations[dominant])
    
    # Intensity observation (no clinical framing)
    if avg_intensity > 7:
        reflection_items.append({
            "title": "Strong Emotional Expression",
            "body": f"Your recent entries have carried strong emotional expression (average {avg_intensity:.1f}/10). What feels most alive for you right now?",
            "type": "observation",
        })
    elif avg_intensity < 3:
        reflection_items.append({
            "title": "A Calmer Tone",
            "body": f"Your recent entries have had a calmer, steadier tone (average {avg_intensity:.1f}/10). Is this a restful kind of calm?",
            "type": "observation",
        })
    
    # Writing theme observations (NOT behavioral patterns or keyword surveillance)
    if patterns:
        reflection_items.append({
            "title": "Themes in Your Writing",
            "body": " ".join(patterns[:2]),
            "type": "theme",
        })
    
    # Possible emotional shift observation (low-confidence language)
    increasing_themes = [t for t in trends if t.get("direction") == "rising" and t.get("emotion") in ("sadness", "anger", "fear")]
    if increasing_themes:
        emotions_names = ", ".join(t.get("emotion", "") for t in increasing_themes)
        reflection_items.append({
            "title": "A Possible Shift",
            "body": f"It seems like {emotions_names} may be more present in your recent entries compared to earlier ones. Would you like to reflect on what might be contributing to this?",
            "type": "theme",
        })
    
    # Consistency observation
    total_days = len(set(r.created_at.date() for r in emotion_records))
    if total_days >= 7:
        reflection_items.append({
            "title": "Your Writing Journey",
            "body": f"You've written on {total_days} different days this month. Regular reflection can be a meaningful practice.",
            "type": "uplift",
        })
    
    return {
        "status": "ready",
        "emotional_summary": {
            "most_frequent_emotion": dominant,
            "secondary_emotion": secondary,
            "average_intensity": round(avg_intensity, 1),
            "total_entries_analyzed": len(emotion_records),
            "distribution": distribution,
        },
        "reflections": reflection_items,
        "disclaimer": (
            "This is not a clinical assessment or diagnosis. These observations are based only "
            "on your written words and may not reflect your full emotional experience. "
            "If you are in distress, please reach out to a trusted person or crisis helpline."
        ),
    }

@router.get("/semantic-themes")
def get_semantic_themes(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Find recurring semantic themes in the user's journal entries.
    
    Premium feature only. Uses sentence-transformers clustering.
    """
    from fastapi import HTTPException
    
    if current_user.tier != "premium":
        raise HTTPException(
            status_code=403,
            detail="Semantic themes require a Premium subscription."
        )

    # Get last 50 entries to cluster
    entries = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == current_user.id)
        .order_by(JournalEntry.created_at.desc())
        .limit(50)
        .all()
    )

    if len(entries) < 3:
        return {"themes": []}

    formatted_entries = [
        {"id": e.id, "content": e.content, "embedding": e.embedding}
        for e in entries
    ]

    clusters = extract_semantic_themes(formatted_entries, n_clusters=3)
    return {"themes": clusters}

@router.post("/feedback/{entry_id}")
def submit_emotion_feedback(
    entry_id: int,
    is_accurate: bool = Query(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Log user feedback on whether the ML emotion detection was accurate."""
    from fastapi import HTTPException
    
    emotion_record = (
        db.query(EmotionRecord)
        .filter(
            EmotionRecord.entry_id == entry_id,
            EmotionRecord.user_id == current_user.id
        )
        .first()
    )
    
    if not emotion_record:
        raise HTTPException(
            status_code=404,
            detail="Emotion record not found for this entry."
        )
        
    emotion_record.user_feedback_accurate = is_accurate
    db.commit()
    
    return {"status": "success", "message": "Feedback logged for Active Learning dataset."}
