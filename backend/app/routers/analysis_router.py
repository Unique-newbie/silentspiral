"""Analysis API router — standalone emotion analysis."""
from fastapi import APIRouter, Depends

from ..models import User
from ..schemas import AnalysisRequest, EmotionResponse
from ..auth import get_current_user
from ..ml.emotion_detector import detect_with_metadata
from ..ml.intensity import compute_intensity
from ..safety import filter_output, generate_safe_summary

router = APIRouter(prefix="/analyze", tags=["Analysis"])


@router.post("/", response_model=EmotionResponse)
def analyze_text(
    request: AnalysisRequest,
    current_user: User = Depends(get_current_user),
):
    """Analyze text for emotions without creating a journal entry.
    
    Returns emotion probabilities, dominant emotion, expression strength,
    confidence score, detection method, and a safety-filtered summary.
    """
    analysis = detect_with_metadata(request.text)
    intensity = compute_intensity(request.text, analysis["emotions"])
    confidence = analysis.get("confidence_score", 0.0)
    summary = generate_safe_summary(analysis["dominant_emotion"], intensity, confidence)
    safe_summary = filter_output(summary)

    return EmotionResponse(
        emotions=analysis["emotions"],
        dominant_emotion=analysis["dominant_emotion"],
        intensity=intensity,
        confidence_score=confidence,
        detection_method=analysis.get("method", "transformer"),
        is_low_confidence=analysis.get("is_low_confidence", False),
        safe_summary=safe_summary,
        caveats=analysis.get("caveats", []),
    )
