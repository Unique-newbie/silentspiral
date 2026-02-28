"""Authentication API router."""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import User, JournalEntry, EmotionRecord
from ..schemas import UserCreate, UserLogin, UserUpdate, UserResponse, TokenResponse
from ..auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    validate_password_strength,
)

router = APIRouter(prefix="/auth", tags=["Authentication"])


@router.post("/register", response_model=TokenResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserCreate, db: Session = Depends(get_db)):
    """Register a new user."""
    # Check if email already exists
    existing = db.query(User).filter(User.email == user_data.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    # Validate password strength
    validate_password_strength(user_data.password)

    user = User(
        email=user_data.email,
        hashed_password=hash_password(user_data.password),
        display_name=user_data.display_name,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(data={"sub": str(user.id)})
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )


@router.post("/login", response_model=TokenResponse)
def login(credentials: UserLogin, db: Session = Depends(get_db)):
    """Log in with email and password."""
    user = db.query(User).filter(User.email == credentials.email).first()
    if not user or not verify_password(credentials.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(data={"sub": str(user.id)})
    return TokenResponse(
        access_token=token,
        user=UserResponse.model_validate(user),
    )


@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    """Get the current authenticated user."""
    return UserResponse.model_validate(current_user)


@router.patch("/me", response_model=UserResponse)
def update_profile(
    updates: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update user profile settings."""
    if updates.display_name is not None:
        current_user.display_name = updates.display_name
    if updates.wants_advice is not None:
        current_user.wants_advice = updates.wants_advice
    if updates.emotion_detection_enabled is not None:
        current_user.emotion_detection_enabled = updates.emotion_detection_enabled

    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.delete("/delete-account", status_code=status.HTTP_200_OK)
def delete_account(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Permanently delete user account and ALL associated data.
    
    This performs a cascade delete:
    - All journal entries
    - All emotion records
    - The user account itself
    
    This action is IRREVERSIBLE.
    """
    user_id = current_user.id

    # Delete emotion records first (foreign key to journal entries)
    db.query(EmotionRecord).filter(EmotionRecord.user_id == user_id).delete()
    # Delete journal entries
    db.query(JournalEntry).filter(JournalEntry.user_id == user_id).delete()
    # Delete user
    db.query(User).filter(User.id == user_id).delete()
    
    db.commit()

    return {
        "message": "Your account and all associated data have been permanently deleted.",
        "deleted": True,
    }


@router.get("/export-data")
def export_data(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Export all user data in JSON format (GDPR-style data portability).
    
    Includes:
    - User profile (without password)
    - All journal entries with timestamps
    - Emotion analysis results (distributions, not raw model internals)
    
    Excludes:
    - Raw ML model scores and confidence internals
    - Hashed password
    """
    from fastapi import HTTPException
    if current_user.tier != "premium":
        raise HTTPException(
            status_code=403,
            detail="Data export requires a Premium subscription."
        )

    entries = (
        db.query(JournalEntry)
        .filter(JournalEntry.user_id == current_user.id)
        .order_by(JournalEntry.created_at.asc())
        .all()
    )

    export_entries = []
    for entry in entries:
        entry_data = {
            "id": entry.id,
            "content": entry.content,
            "guided_question": entry.guided_question,
            "word_count": entry.word_count,
            "created_at": entry.created_at.isoformat(),
        }
        if entry.emotion_record:
            entry_data["emotion"] = {
                "dominant_emotion": entry.emotion_record.dominant_emotion,
                "intensity": entry.emotion_record.intensity,
                "emotions": entry.emotion_record.emotions,
            }
        export_entries.append(entry_data)

    return {
        "watermark": "AI-generated analysis, non-clinical. Exported from Silent Spiral.",
        "exported_at": __import__("datetime").datetime.now(__import__("datetime").timezone.utc).isoformat(),
        "user": {
            "id": current_user.id,
            "email": current_user.email,
            "display_name": current_user.display_name,
            "tier": current_user.tier,
            "created_at": current_user.created_at.isoformat(),
        },
        "total_entries": len(export_entries),
        "entries": export_entries,
    }
