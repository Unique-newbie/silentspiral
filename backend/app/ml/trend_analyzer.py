"""Trend Analysis Engine.

Analyzes emotion patterns over time to surface:
- Frequency distributions
- Directional changes with low-confidence language
- Neutral writing-habit statistics

Uses simple linear regression and frequency analysis.
Minimum data requirements: ≥7 entries across ≥4 distinct days.

Language rules:
- NEVER use "detected", "warning", "behavioral pattern"
- ALWAYS use "it seems", "a possible shift", "compared to earlier entries"
"""
from typing import Dict, List, Optional
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone


def compute_emotion_distribution(emotion_records: list) -> Dict[str, float]:
    """Compute average emotion distribution across records."""
    if not emotion_records:
        return {}

    totals = defaultdict(float)
    count = len(emotion_records)

    for record in emotion_records:
        emotions = record.emotions if hasattr(record, 'emotions') else record.get("emotions", {})
        for emotion, score in emotions.items():
            totals[emotion] += score

    return {emotion: round(total / count, 4) for emotion, total in totals.items()}


def detect_trends(emotion_records: list) -> List[Dict]:
    """Surface possible directional shifts using simple slope analysis.

    Minimum requirements: ≥7 records across ≥4 distinct days.
    Groups records by day and computes directional trends for each emotion.
    """
    if len(emotion_records) < 7:
        return []

    # Check distinct days requirement
    dates_seen = set()
    for record in emotion_records:
        created = record.created_at if hasattr(record, 'created_at') else record.get("created_at")
        if isinstance(created, str):
            created = datetime.fromisoformat(created)
        dates_seen.add(created.strftime("%Y-%m-%d"))

    if len(dates_seen) < 4:
        return []

    # Group emotion scores by date
    daily_scores = defaultdict(lambda: defaultdict(list))
    for record in emotion_records:
        created = record.created_at if hasattr(record, 'created_at') else record.get("created_at")
        if isinstance(created, str):
            created = datetime.fromisoformat(created)
        date_key = created.strftime("%Y-%m-%d")
        emotions = record.emotions if hasattr(record, 'emotions') else record.get("emotions", {})
        for emotion, score in emotions.items():
            daily_scores[date_key][emotion].append(score)

    # Average daily scores
    dates = sorted(daily_scores.keys())
    if len(dates) < 4:
        return []

    trends = []
    all_emotions = set()
    for scores in daily_scores.values():
        all_emotions.update(scores.keys())

    for emotion in all_emotions:
        if emotion in ("neutral", "mixed"):
            continue
        values = []
        for date in dates:
            day_scores = daily_scores[date].get(emotion, [0.0])
            values.append(sum(day_scores) / len(day_scores))

        # Simple slope: compare first half average to second half average
        mid = len(values) // 2
        first_half = sum(values[:mid]) / max(mid, 1)
        second_half = sum(values[mid:]) / max(len(values) - mid, 1)
        change = second_half - first_half

        if abs(change) > 0.08:  # Higher threshold for meaningful change
            direction = "rising" if change > 0 else "falling"
            trends.append({
                "emotion": emotion,
                "direction": direction,
                "magnitude": round(abs(change), 4),
                "insight": _generate_trend_insight(emotion, direction),
            })

    return sorted(trends, key=lambda t: t["magnitude"], reverse=True)


def detect_behavioral_patterns(journal_entries: list) -> List[str]:
    """Surface writing-habit observations from journaling habits.

    Minimum requirement: ≥7 entries.
    NO keyword surveillance. NO judgmental language.
    Only neutral statistics about writing frequency and length.
    """
    patterns = []
    if len(journal_entries) < 7:
        return patterns

    # 1. Check journaling frequency (compare recent vs earlier)
    entries_sorted = sorted(
        journal_entries,
        key=lambda e: e.created_at if hasattr(e, 'created_at') else e.get("created_at", ""),
    )
    mid = len(entries_sorted) // 2
    first_half = entries_sorted[:mid]
    second_half = entries_sorted[mid:]

    if len(first_half) > 0 and len(second_half) > 0:
        # Compare average gap between entries
        def avg_gap(entries):
            if len(entries) < 2:
                return 1
            gaps = []
            for i in range(1, len(entries)):
                c1 = entries[i-1].created_at if hasattr(entries[i-1], 'created_at') else entries[i-1].get("created_at")
                c2 = entries[i].created_at if hasattr(entries[i], 'created_at') else entries[i].get("created_at")
                if isinstance(c1, str):
                    c1 = datetime.fromisoformat(c1)
                if isinstance(c2, str):
                    c2 = datetime.fromisoformat(c2)
                gaps.append((c2 - c1).total_seconds() / 3600)
            return sum(gaps) / len(gaps) if gaps else 1

        early_gap = avg_gap(first_half)
        recent_gap = avg_gap(second_half)
        if recent_gap > early_gap * 1.5 and recent_gap > 24:
            patterns.append("Compared to your earlier entries, your recent writing has been less frequent — that's perfectly okay.")

    # 2. Check entry length
    def get_word_count(entry):
        content = entry.content if hasattr(entry, 'content') else entry.get("content", "")
        return len(content.split())

    early_avg = sum(get_word_count(e) for e in first_half) / max(len(first_half), 1)
    recent_avg = sum(get_word_count(e) for e in second_half) / max(len(second_half), 1)
    if recent_avg < early_avg * 0.6 and early_avg > 20:
        patterns.append("Your recent entries have been more concise compared to earlier ones.")

    # NOTE: Keyword surveillance ("you used these words") is intentionally removed.
    # Flagging specific emotional words users wrote is surveillance-adjacent and unethical.

    return patterns


def _generate_trend_insight(emotion: str, direction: str) -> str:
    """Generate a neutral, low-confidence insight for a possible trend.

    Uses language like 'it seems', 'a possible shift' — never 'detected' or 'warning'.
    """
    insights = {
        ("joy", "rising"): "It seems like there's been more positivity in your recent reflections.",
        ("joy", "falling"): "The lighter moments seem to be quieter in your recent writing. That's okay — it ebbs and flows.",
        ("sadness", "rising"): "A more reflective or heavier tone seems to be appearing in your recent entries.",
        ("sadness", "falling"): "The heavier tones seem to be easing a bit in your recent writing.",
        ("anger", "rising"): "There seems to be more intensity coming through in your recent entries.",
        ("anger", "falling"): "The intensity in your writing seems to be settling.",
        ("fear", "rising"): "A sense of unease seems to be more present in your recent reflections.",
        ("fear", "falling"): "The sense of unease seems to be lightening a bit.",
        ("surprise", "rising"): "There seems to be a sense of the unexpected in your recent reflections.",
        ("surprise", "falling"): "Things seem to be feeling more predictable in your writing lately.",
        ("disgust", "rising"): "Some discomfort seems to be showing up more in your writing.",
        ("disgust", "falling"): "The discomfort you've expressed seems to be easing.",
    }
    return insights.get(
        (emotion, direction),
        f"A possible shift in {emotion} appears across your recent entries."
    )


def generate_journal_stats(journal_entries: list) -> Dict:
    """Generate statistics about journaling habits."""
    if not journal_entries:
        return {"total_entries": 0, "avg_word_count": 0, "streak_days": 0, "total_words": 0}

    total = len(journal_entries)
    word_counts = []
    dates = set()

    for entry in journal_entries:
        content = entry.content if hasattr(entry, 'content') else entry.get("content", "")
        word_counts.append(len(content.split()))
        created = entry.created_at if hasattr(entry, 'created_at') else entry.get("created_at")
        if isinstance(created, str):
            created = datetime.fromisoformat(created)
        dates.add(created.date())

    # Calculate streak
    streak = 0
    today = datetime.now(timezone.utc).date()
    current = today
    while current in dates:
        streak += 1
        current -= timedelta(days=1)

    return {
        "total_entries": total,
        "avg_word_count": round(sum(word_counts) / len(word_counts)) if word_counts else 0,
        "streak_days": streak,
        "total_words": sum(word_counts),
    }
