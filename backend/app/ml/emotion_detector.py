"""Emotion Detection Pipeline using HuggingFace Transformers.

Model: j-hartmann/emotion-english-distilroberta-base
- 7 classes: anger, disgust, fear, joy, neutral, sadness, surprise
- DistilRoBERTa-based, lightweight and fast
- Well-validated on multiple emotion datasets

Fallback: Lexicon-based emotion detection for explainability.

CONFIDENCE THRESHOLD: If max probability < 0.40, label emotion as "mixed".
This handles ambiguous text, sarcasm, and mixed-emotion entries.
"""
from typing import Dict, List, Tuple
import re

# Lazy-loaded model to avoid startup delay
_pipeline = None

CONFIDENCE_THRESHOLD = 0.40


def _get_pipeline():
    """Lazy-load the HuggingFace emotion classification pipeline."""
    global _pipeline
    if _pipeline is None:
        try:
            from transformers import pipeline
            _pipeline = pipeline(
                "text-classification",
                model="j-hartmann/emotion-english-distilroberta-base",
                top_k=None,
                device=-1,  # CPU inference
            )
        except Exception as e:
            print(f"[EmotionDetector] Failed to load model: {e}")
            _pipeline = "fallback"
    return _pipeline


# ── Lexicon-based fallback ──────────────────────────
EMOTION_LEXICON = {
    "joy": [
        "happy", "glad", "joyful", "excited", "wonderful", "amazing",
        "grateful", "thankful", "blessed", "love", "loving", "delighted",
        "cheerful", "content", "satisfied", "proud", "hopeful", "optimistic",
        "peaceful", "calm", "relaxed", "energized", "inspired", "motivated",
        "thrilled", "ecstatic", "elated", "blissful", "radiant", "vibrant",
    ],
    "sadness": [
        "sad", "unhappy", "down", "low", "lonely", "alone", "empty",
        "hopeless", "helpless", "miserable", "heartbroken", "grief",
        "mourning", "loss", "crying", "tears", "blue", "gloomy",
        "melancholy", "somber", "drained", "exhausted", "tired", "weary",
        "numb", "disconnected", "lost", "broken", "heavy", "dark",
    ],
    "anger": [
        "angry", "furious", "mad", "frustrated", "annoyed", "irritated",
        "rage", "hostile", "resentful", "bitter", "hate", "hateful",
        "enraged", "outraged", "aggressive", "agitated", "tense",
        "livid", "infuriated", "provoked", "offended", "disgusted",
    ],
    "fear": [
        "afraid", "scared", "anxious", "worried", "nervous", "panic",
        "terrified", "frightened", "uneasy", "dread", "apprehensive",
        "insecure", "vulnerable", "overwhelmed", "stressed", "tense",
        "paranoid", "fearful", "threatened", "alarmed", "shaky",
    ],
    "surprise": [
        "surprised", "shocked", "amazed", "astonished", "unexpected",
        "bewildered", "stunned", "startled", "speechless", "disbelief",
        "unbelievable", "incredible", "wow", "whoa", "mind-blown",
    ],
    "disgust": [
        "disgusted", "revolted", "repulsed", "sick", "gross", "awful",
        "horrible", "terrible", "appalling", "nasty", "vile", "loathe",
    ],
    "neutral": [
        "fine", "okay", "alright", "normal", "usual", "regular",
        "nothing special", "same", "unchanged", "moderate", "balanced",
    ],
}


def detect_emotions_lexicon(text: str) -> Dict[str, float]:
    """Fallback lexicon-based emotion detection with word frequency scoring."""
    words = re.findall(r'\b\w+\b', text.lower())
    scores = {emotion: 0.0 for emotion in EMOTION_LEXICON}
    total_matches = 0

    for word in words:
        for emotion, keywords in EMOTION_LEXICON.items():
            if word in keywords:
                scores[emotion] += 1.0
                total_matches += 1

    # Normalize scores to probabilities
    if total_matches > 0:
        scores = {k: round(v / total_matches, 4) for k, v in scores.items()}
    else:
        # Default to neutral
        scores["neutral"] = 1.0

    return scores


def _is_too_short(text: str) -> bool:
    """Check if text is too short for reliable emotion detection."""
    words = text.strip().split()
    return len(words) < 5


def _is_likely_non_emotional(text: str) -> bool:
    """Heuristic: check if text is a list, code, or non-emotional content."""
    lines = text.strip().split("\n")
    # If most lines start with bullets, numbers, or dashes, it's likely a list
    list_markers = sum(1 for line in lines if re.match(r'^\s*[-•*\d]+[.)]?\s', line))
    if len(lines) > 2 and list_markers / len(lines) > 0.6:
        return True
    return False


def _estimate_english_ratio(text: str) -> float:
    """Estimate percentage of ASCII alphabetic characters as proxy for English text."""
    if not text:
        return 0.0
    alpha_chars = sum(1 for c in text if c.isalpha())
    if alpha_chars == 0:
        return 0.0
    ascii_alpha = sum(1 for c in text if c.isalpha() and ord(c) < 128)
    return ascii_alpha / alpha_chars


def detect_emotions(text: str) -> Dict[str, float]:
    """Detect emotions from text using the HuggingFace model with lexicon fallback.
    
    Returns a dictionary of emotion -> probability.
    """
    pipe = _get_pipeline()

    if pipe == "fallback" or pipe is None:
        return detect_emotions_lexicon(text)

    try:
        # Truncate to model max length
        truncated = text[:512]
        results = pipe(truncated)

        if results and isinstance(results, list):
            # Pipeline returns list of lists when top_k=None
            predictions = results[0] if isinstance(results[0], list) else results
            scores = {}
            for pred in predictions:
                label = pred["label"].lower()
                scores[label] = round(pred["score"], 4)
            return scores
        else:
            return detect_emotions_lexicon(text)

    except Exception as e:
        print(f"[EmotionDetector] Model inference failed: {e}")
        return detect_emotions_lexicon(text)


def get_dominant_emotion(emotions: Dict[str, float], confidence_threshold: float = CONFIDENCE_THRESHOLD) -> str:
    """Return the emotion with the highest score.
    
    If max probability is below the confidence threshold, returns "mixed" 
    to indicate ambiguous or unclear emotional content.
    """
    if not emotions:
        return "neutral"
    
    max_emotion = max(emotions, key=emotions.get)
    max_score = emotions[max_emotion]
    
    if max_score < confidence_threshold:
        return "mixed"
    
    return max_emotion


def detect_with_metadata(text: str) -> Dict:
    """Full emotion detection with dominant emotion, confidence, and metadata.
    
    Handles edge cases:
    - Very short text (< 5 words): returns "mixed" with low confidence
    - Non-English text: returns "mixed" with caveat
    - Lists / non-emotional text: returns "neutral" with low confidence
    
    Returns:
        dict with keys: emotions, dominant_emotion, method, confidence_score,
                        is_low_confidence, caveats
    """
    caveats = []
    method = "transformer" if _get_pipeline() not in ("fallback", None) else "lexicon"
    
    # Edge case: very short text
    if _is_too_short(text):
        emotions = detect_emotions(text)
        return {
            "emotions": emotions,
            "dominant_emotion": "mixed",
            "method": method,
            "confidence_score": 0.2,
            "is_low_confidence": True,
            "caveats": ["Text is very short — emotion detection may be unreliable."],
        }
    
    # Edge case: likely non-English
    if _estimate_english_ratio(text) < 0.7:
        emotions = detect_emotions(text)
        return {
            "emotions": emotions,
            "dominant_emotion": "mixed",
            "method": method,
            "confidence_score": 0.15,
            "is_low_confidence": True,
            "caveats": ["Text may not be in English — emotion detection is optimized for English."],
        }
    
    # Edge case: non-emotional content (lists, etc.)
    if _is_likely_non_emotional(text):
        emotions = detect_emotions(text)
        return {
            "emotions": emotions,
            "dominant_emotion": "neutral",
            "method": method,
            "confidence_score": 0.3,
            "is_low_confidence": True,
            "caveats": ["Text appears to be a list or structured content."],
        }
    
    # Normal detection
    emotions = detect_emotions(text)
    max_score = max(emotions.values(), default=0.0)
    dominant = get_dominant_emotion(emotions)
    is_low_confidence = max_score < CONFIDENCE_THRESHOLD
    
    if is_low_confidence:
        caveats.append("Emotion detection confidence is low — the result may not be accurate.")
    
    return {
        "emotions": emotions,
        "dominant_emotion": dominant,
        "method": method,
        "confidence_score": round(max_score, 4),
        "is_low_confidence": is_low_confidence,
        "caveats": caveats,
    }
