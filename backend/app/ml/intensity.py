"""Emotional expression strength scoring.

Computes a 0-10 score representing the STRENGTH OF EMOTIONAL EXPRESSION in text.
This is NOT a measure of emotional severity, risk, or clinical significance.

Based on:
1. Emotion probability distribution (high max = high expression strength)
2. Modifier words (amplifiers and diminishers)
3. Text features (exclamation marks, caps, repetition) — given LOW weight 
   to avoid equating writing style with emotional state
"""
import re
from typing import Dict

AMPLIFIERS = {
    "very", "extremely", "incredibly", "absolutely", "completely",
    "totally", "utterly", "deeply", "profoundly", "intensely",
    "always", "never", "constantly", "forever", "endlessly",
    "exhausted", "devastated", "overwhelmed", "shattered", "crushed",
    "unbearable", "excruciating", "agonizing", "terrifying",
    "so much", "too much", "cant take", "can't take", "breaking point",
}

DIMINISHERS = {
    "slightly", "somewhat", "a bit", "a little", "kind of",
    "sort of", "mildly", "barely", "hardly", "faintly",
    "occasionally", "sometimes", "maybe", "perhaps",
}


def compute_intensity(text: str, emotions: Dict[str, float]) -> float:
    """Compute emotional expression strength on a 0-10 scale.
    
    This measures the STRENGTH of emotional expression in the text,
    NOT the severity of the user's emotional state.
    
    Combines:
    - Max emotion probability (0-1 → 0-5 base score)
    - Modifier words (±2 adjustment)
    - Text features (±0.5 adjustment) — LOW weight to avoid equating
      stylistic markers with emotional severity
    """
    if not emotions:
        return 0.0

    text_lower = text.lower()
    words = set(re.findall(r'\b\w+\b', text_lower))

    # 1. Base score from max emotion probability
    max_prob = max(emotions.values(), default=0.0)
    # If neutral is dominant and highest, lower the base
    dominant = max(emotions, key=emotions.get)
    if dominant == "neutral":
        base_score = max_prob * 2.0  # Neutral = lower intensity
    else:
        base_score = max_prob * 5.0

    # 2. Modifier adjustment
    amplifier_count = sum(1 for amp in AMPLIFIERS if amp in text_lower)
    diminisher_count = sum(1 for dim in DIMINISHERS if dim in text_lower)
    modifier_adjustment = min(amplifier_count * 0.5, 2.0) - min(diminisher_count * 0.5, 1.5)

    # 3. Text features — REDUCED weight to avoid equating writing style
    # with emotional severity. Caps and exclamation marks are stylistic
    # choices, not reliable indicators of emotional distress.
    feature_adjustment = 0.0
    # Exclamation marks — reduced from 0.3 to 0.15
    exclamation_count = text.count("!")
    feature_adjustment += min(exclamation_count * 0.15, 0.5)
    # All caps words — reduced from 0.2 to 0.1
    caps_words = len(re.findall(r'\b[A-Z]{2,}\b', text))
    feature_adjustment += min(caps_words * 0.1, 0.3)
    # Repeated characters (e.g., "soooo") — reduced from 0.2 to 0.1
    repeated = len(re.findall(r'(.)\1{2,}', text))
    feature_adjustment += min(repeated * 0.1, 0.2)

    # Combine and clamp
    total = base_score + modifier_adjustment + feature_adjustment
    return round(max(0.0, min(10.0, total)), 1)
