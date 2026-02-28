"""Reflection Prompt Generator.

Generates gentle, non-prescriptive reflection prompts based on:
1. Current detected emotions
2. Recent emotional patterns
3. General daily check-in prompts

Rules:
- NEVER give advice or solutions
- NEVER diagnose or label
- ONLY ask reflective questions
- Use gentle, non-judgmental language
"""
import random
from typing import Dict, List, Optional


# ── General daily prompts ──────────────────────────
DAILY_PROMPTS = [
    {"prompt": "What moment stood out to you today?", "category": "reflection"},
    {"prompt": "How would you describe your energy right now?", "category": "awareness"},
    {"prompt": "What's one thing you noticed about yourself today?", "category": "self-awareness"},
    {"prompt": "If today had a color, what would it be and why?", "category": "creative"},
    {"prompt": "What felt easy today? What felt harder?", "category": "balance"},
    {"prompt": "Is there something on your mind that you haven't put into words yet?", "category": "exploration"},
    {"prompt": "What would feel good to let go of right now?", "category": "release"},
    {"prompt": "How does your body feel in this moment?", "category": "body-awareness"},
    {"prompt": "What's something small that brought you comfort today?", "category": "gratitude"},
    {"prompt": "If you could tell your morning self one thing, what would it be?", "category": "reflection"},
    {"prompt": "What are you carrying right now that isn't yours to hold?", "category": "boundaries"},
    {"prompt": "What does rest look like for you today?", "category": "self-care"},
]

# ── Emotion-specific prompts ──────────────────────────
EMOTION_PROMPTS = {
    "joy": [
        {"prompt": "What's contributing to this sense of lightness?", "category": "exploration"},
        {"prompt": "How can you hold onto this feeling a little longer?", "category": "savoring"},
        {"prompt": "Who or what has been part of this positive energy?", "category": "connection"},
        {"prompt": "What does joy feel like in your body right now?", "category": "body-awareness"},
    ],
    "sadness": [
        {"prompt": "What would it feel like to sit with this feeling for a moment, without trying to fix it?", "category": "acceptance"},
        {"prompt": "Is there something underneath this sadness that wants to be heard?", "category": "exploration"},
        {"prompt": "What kind of comfort would feel right for you today?", "category": "self-care"},
        {"prompt": "If this feeling could speak, what might it say?", "category": "creative"},
    ],
    "anger": [
        {"prompt": "What boundary might have been crossed recently?", "category": "boundaries"},
        {"prompt": "Is this frustration trying to protect something important to you?", "category": "exploration"},
        {"prompt": "What would feel fair to you in this situation?", "category": "values"},
        {"prompt": "Where do you feel this intensity in your body?", "category": "body-awareness"},
    ],
    "fear": [
        {"prompt": "What feels uncertain right now?", "category": "exploration"},
        {"prompt": "What's the smallest step that would feel manageable?", "category": "grounding"},
        {"prompt": "Is this worry about something happening now, or something that might happen?", "category": "awareness"},
        {"prompt": "What has helped you feel safer in the past?", "category": "resources"},
    ],
    "surprise": [
        {"prompt": "What caught you off guard today?", "category": "reflection"},
        {"prompt": "How are you processing this unexpected turn?", "category": "exploration"},
        {"prompt": "Does this surprise feel more exciting or unsettling?", "category": "awareness"},
    ],
    "disgust": [
        {"prompt": "What feels like it doesn't align with your values right now?", "category": "values"},
        {"prompt": "Is there something here that you'd like to create distance from?", "category": "boundaries"},
        {"prompt": "What would feel more in line with what matters to you?", "category": "exploration"},
    ],
    "neutral": [
        {"prompt": "When things feel steady, what do you notice?", "category": "awareness"},
        {"prompt": "Is this calm a restful kind or a waiting kind?", "category": "exploration"},
        {"prompt": "What's one small thing you're looking forward to?", "category": "anticipation"},
    ],
}

# ── Pattern-aware prompts ──────────────────────────
TREND_PROMPTS = {
    "rising_sadness": [
        "You've been carrying a heavier tone in your reflections lately. What feels most present right now?",
        "There's been a quieter energy in your recent entries. Would you like to explore what's beneath it?",
    ],
    "rising_anger": [
        "There's been more intensity in your recent writing. What's asking for your attention?",
        "You've expressed some frustration lately. Is there something that feels unresolved?",
    ],
    "rising_fear": [
        "A sense of unease has been showing up more. What feels most uncertain right now?",
        "Your recent entries carry some worry. What would help you feel a bit more grounded?",
    ],
    "falling_joy": [
        "The lighter moments seem less frequent lately. What usually brings you a small spark?",
        "Positivity has been quieter recently. What does joy look like for you on ordinary days?",
    ],
    "reduced_frequency": [
        "It's been a little while since your last entry. Even a sentence or two can be meaningful.",
        "No pressure to write a lot — just checking in. How are you, really?",
    ],
    "shorter_entries": [
        "Your entries have been more concise lately. Sometimes that says a lot too.",
        "Fewer words can carry big meaning. Is there something you'd like to expand on?",
    ],
}


def get_daily_prompts(count: int = 3) -> List[Dict]:
    """Get random daily reflection prompts."""
    return random.sample(DAILY_PROMPTS, min(count, len(DAILY_PROMPTS)))


def get_emotion_prompts(dominant_emotion: str, count: int = 2) -> List[Dict]:
    """Get prompts tailored to the current dominant emotion."""
    prompts = EMOTION_PROMPTS.get(dominant_emotion, EMOTION_PROMPTS["neutral"])
    return random.sample(prompts, min(count, len(prompts)))


def get_trend_prompts(trends: List[Dict], patterns: List[str]) -> List[Dict]:
    """Get prompts based on detected emotional trends and behavioral patterns."""
    prompts = []

    for trend in trends[:2]:  # Top 2 trends
        key = f"{trend['direction']}_{trend['emotion']}"
        if key in TREND_PROMPTS:
            prompt_text = random.choice(TREND_PROMPTS[key])
            prompts.append({
                "prompt": prompt_text,
                "context": f"Based on a {trend['direction']} trend in {trend['emotion']}",
                "category": "trend-aware",
            })

    for pattern in patterns[:1]:  # Top pattern
        if "frequency" in pattern.lower():
            key = "reduced_frequency"
        elif "shorter" in pattern.lower():
            key = "shorter_entries"
        else:
            continue

        if key in TREND_PROMPTS:
            prompts.append({
                "prompt": random.choice(TREND_PROMPTS[key]),
                "context": pattern,
                "category": "behavioral",
            })

    return prompts


def generate_prompts(
    dominant_emotion: Optional[str] = None,
    trends: Optional[List[Dict]] = None,
    patterns: Optional[List[str]] = None,
    is_premium: bool = False,
) -> List[Dict]:
    """Generate a combined set of reflection prompts.
    
    Free tier: 3 daily prompts
    Premium tier: 3 daily + 2 emotion-specific + trend-aware prompts
    """
    prompts = get_daily_prompts(3)

    if is_premium or dominant_emotion:
        if dominant_emotion:
            prompts.extend(get_emotion_prompts(dominant_emotion, 2))

        if trends and is_premium:
            prompts.extend(get_trend_prompts(trends, patterns or []))

    # Add context field to daily prompts (they don't have it)
    for p in prompts:
        if "context" not in p:
            p["context"] = None

    return prompts


# ── Guided journaling questions ──────────────────────────
GUIDED_QUESTIONS = [
    "What's the first emotion you noticed when you woke up today?",
    "Describe a moment today when you felt most like yourself.",
    "What challenged you today, and how did you respond?",
    "What are three things you're aware of feeling right now?",
    "If you could change one thing about today, what would it be?",
    "What conversation stayed with you today?",
    "What did you do today that was just for you?",
    "Describe your current mood as weather — sunny, cloudy, stormy?",
    "What would tomorrow's best version look like?",
]

# Deep prompts that may surface heavy content — shown with a content warning
DEEP_GUIDED_QUESTIONS = [
    "What's something you've been avoiding thinking about?",
    "What would you say to a younger version of yourself?",
    "What pain have you been carrying that you haven't spoken about?",
]


def get_guided_question(allow_deep: bool = False) -> dict:
    """Get a random guided journaling question.

    Returns a dict with 'question' and 'is_deep' flag.
    Deep prompts may surface heavy content and should show a content warning.
    """
    import random
    if allow_deep and random.random() < 0.2:  # 20% chance of deep prompt
        return {
            "question": random.choice(DEEP_GUIDED_QUESTIONS),
            "is_deep": True,
        }
    return {
        "question": random.choice(GUIDED_QUESTIONS),
        "is_deep": False,
    }
