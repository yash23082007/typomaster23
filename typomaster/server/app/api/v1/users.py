from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.db.models import User
from app.schemas.user import UserResponse, UserStats, UserSettingsUpdate, AccessibilitySettings
from app.core.security import get_current_user

router = APIRouter()

@router.get("/settings")
async def get_user_settings(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current user's settings."""
    return current_user.settings or AccessibilitySettings().model_dump()

@router.put("/settings")
async def update_user_settings(
    settings_update: UserSettingsUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Update current user's settings."""
    # Fetch the user within this session
    result = await db.execute(
        select(User).where(User.id == current_user.id)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    user.settings = settings_update.settings.model_dump()
    await db.commit()
    
    return {"message": "Settings updated successfully", "settings": user.settings}

@router.get("/profile/{user_id}", response_model=UserResponse)
async def get_user_profile(
    user_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get a user's public profile."""
    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    return UserResponse(
        id=user.id,
        username=user.username,
        email="",  # Don't expose email
        avatar=user.avatar,
        stats=UserStats(
            total_sessions=user.total_sessions,
            average_wpm=user.average_wpm,
            average_accuracy=user.average_accuracy,
            total_words_typed=user.total_words_typed,
            total_time_spent=user.total_time_spent,
            best_wpm=user.best_wpm,
            current_streak=user.current_streak,
            longest_streak=user.longest_streak,
        ),
        created_at=user.created_at,
    )
