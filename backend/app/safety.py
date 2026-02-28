"""Safety & Ethics Layer — Hardcoded filters for clinical/diagnostic language.

This module ensures NO output from Silent Spiral contains:
- Clinical diagnoses or disorder labels
- Treatment or medication recommendations
- Medical advice of any kind

All AI-generated text MUST pass through filter_output() before reaching the user.
"""

# ── Blocked clinical terms ──────────────────────────
CLINICAL_TERMS = {
    "depression", "major depressive disorder", "clinical depression",
    "anxiety disorder", "generalized anxiety", "panic disorder",
    "bipolar disorder", "bipolar", "manic depression",
    "ptsd", "post-traumatic stress", "post traumatic stress",
    "ocd", "obsessive compulsive", "obsessive-compulsive",
    "schizophrenia", "psychosis", "psychotic",
    "borderline personality", "antisocial personality",
    "eating disorder", "anorexia", "bulimia",
    "adhd", "attention deficit", "add",
    "autism spectrum", "asd", "asperger",
    "dissociative", "dissociation disorder",
    "substance abuse", "substance use disorder",
    "suicidal ideation",
    "diagnosis", "diagnose", "diagnosed",
    "disorder", "syndrome", "pathology",
    "clinical", "psychiatric", "psychiatrist",
    "medication", "prescribed", "prescription",
    "antidepressant", "antipsychotic", "benzodiazepine",
    "ssri", "snri", "maoi",
    "therapy session", "cognitive behavioral",
    "mental illness", "mental health condition",
    "treatment plan", "treatment protocol",
    "prognosis", "symptom checklist",
    "dsm", "dsm-5", "icd-10",
}

DIAGNOSIS_PHRASES = [
    "you have", "you are suffering from", "you may have",
    "this indicates", "this suggests a disorder",
    "you should seek treatment", "you need therapy",
    "you need medication", "seek professional help immediately",
    "you are showing signs of", "symptoms consistent with",
    "based on your symptoms", "clinical assessment",
    "you should be evaluated", "requires medical attention",
    "you should see a doctor", "consult a psychiatrist",
]

SAFE_REPLACEMENTS = {
    "you have depression": "you may be experiencing a period of lower energy",
    "you are depressed": "you seem to be going through a tough time",
    "anxiety disorder": "feelings of unease",
    "you need therapy": "speaking with someone you trust might help",
    "seek professional help": "consider reaching out to someone you trust",
    "mental illness": "emotional challenges",
    "symptoms": "patterns you've noticed",
    "diagnosis": "observation",
    "disorder": "experience",
    "treatment": "support",
}

# ── Crisis Keyword Detection ──────────────────────────
# These keywords trigger a STATIC crisis support card.
# NO prediction, NO scoring, NO escalation logic.
CRISIS_KEYWORDS = {
    "suicide", "suicidal", "kill myself", "end my life", "end it all",
    "want to die", "wanna die", "don't want to live", "no reason to live",
    "self-harm", "self harm", "hurt myself", "cutting myself",
    "overdose", "take my life", "better off dead",
    "can't go on", "can't take it anymore", "give up on life",
    "nothing left", "no way out", "ending it",
}

CRISIS_CARD = {
    "message": (
        "This app is not equipped to help in a crisis. "
        "If you or someone you know feels unsafe, please reach out to a support service."
    ),
    "helplines": [
        {"country": "US", "name": "988 Suicide & Crisis Lifeline", "number": "988", "url": "https://988lifeline.org"},
        {"country": "US", "name": "Crisis Text Line", "number": "Text HOME to 741741", "url": "https://www.crisistextline.org"},
        {"country": "UK", "name": "Samaritans", "number": "116 123", "url": "https://www.samaritans.org"},
        {"country": "IN", "name": "iCall", "number": "9152987821", "url": "https://icallhelpline.org"},
        {"country": "Global", "name": "Befrienders Worldwide", "number": "", "url": "https://befrienders.org"},
    ],
    "dismissable": True,
}


def detect_crisis_content(text: str) -> bool:
    """Check if text contains crisis-related keywords.

    This is NOT a prediction or scoring system.
    It simply checks for the presence of specific keywords
    to trigger a static support card.
    """
    text_lower = text.lower()
    for keyword in CRISIS_KEYWORDS:
        if keyword in text_lower:
            return True
    return False


# ── Allowed reflective language ──────────────────────────
SAFE_PREFIXES = [
    "You may notice",
    "This has appeared more often",
    "Would you like to reflect on",
    "It seems like",
    "You've been mentioning",
    "Over the past week",
    "A pattern that stands out",
    "Something worth sitting with",
]

DISCLAIMER = (
    "Silent Spiral is a personal awareness and reflection tool — NOT a medical, "
    "diagnostic, or therapeutic application. It does not provide clinical assessments, "
    "diagnoses, treatment recommendations, or crisis intervention. "
    "Emotion detection is approximate and may not reflect your actual feelings. "
    "If you are in distress, please reach out to a trusted person or crisis helpline."
)

EMOTION_DISCLAIMER = (
    "Emotion detection is approximate and may not reflect your actual feelings. "
    "These observations are based only on your written words."
)


def contains_clinical_language(text: str) -> bool:
    """Check if text contains any blocked clinical terms."""
    text_lower = text.lower()
    for term in CLINICAL_TERMS:
        if term in text_lower:
            return True
    for phrase in DIAGNOSIS_PHRASES:
        if phrase in text_lower:
            return True
    return False


def filter_output(text: str) -> str:
    """Post-process any AI-generated output to remove clinical/diagnostic language.

    Replaces known unsafe phrases with safe alternatives, then checks
    for remaining clinical terms and strips sentences containing them.
    """
    filtered = text
    # Apply direct replacements
    for unsafe, safe in SAFE_REPLACEMENTS.items():
        if unsafe.lower() in filtered.lower():
            # Case-insensitive replacement
            import re
            pattern = re.compile(re.escape(unsafe), re.IGNORECASE)
            filtered = pattern.sub(safe, filtered)

    # Remove any sentences still containing clinical terms
    sentences = filtered.split(". ")
    clean_sentences = []
    for sentence in sentences:
        sentence_lower = sentence.lower()
        has_clinical = False
        for term in CLINICAL_TERMS:
            if term in sentence_lower:
                has_clinical = True
                break
        if not has_clinical:
            clean_sentences.append(sentence)

    return ". ".join(clean_sentences) if clean_sentences else "Thank you for sharing. Would you like to reflect on how you're feeling?"


def generate_safe_summary(dominant_emotion: str, intensity: float, confidence: float = 1.0) -> str:
    """Generate a safe, non-diagnostic summary of emotional analysis.
    
    If confidence is low, uses hedged language.
    """
    if confidence < 0.40:
        return "Your entry carries a mix of emotions. Would you like to explore what stood out?"

    intensity_word = "subtle" if intensity < 3 else "noticeable" if intensity < 6 else "strong"

    emotion_descriptions = {
        "joy": "a sense of positivity",
        "sadness": "a reflective or low-energy tone",
        "anger": "some intensity or frustration",
        "fear": "some unease or concern",
        "surprise": "a sense of the unexpected",
        "disgust": "some discomfort",
        "neutral": "a balanced, steady tone",
        "mixed": "a blend of different emotions",
    }

    description = emotion_descriptions.get(dominant_emotion, "a particular emotional tone")
    return f"Your entry carries {intensity_word} {description}. Would you like to explore this further?"
