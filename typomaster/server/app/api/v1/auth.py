from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.db.models import User
from app.schemas.user import UserRegister, UserLogin, UserResponse, UserWithToken, UserStats
from app.core.security import hash_password, verify_password, create_access_token

router = APIRouter()

@router.post("/register", response_model=UserWithToken)
async def register(
    user_data: UserRegister,
    db: AsyncSession = Depends(get_db)
):
    """Register a new user."""
    # Check if email already exists
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if username already exists
    result = await db.execute(
        select(User).where(User.username == user_data.username)
    )
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    # Create new user
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
    )
    
    db.add(user)
    await db.commit()
    await db.refresh(user)
    
    # Create access token
    token = create_access_token(
        data={
            "sub": user.id,
            "email": user.email,
            "username": user.username,
        }
    )
    
    return UserWithToken(
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            avatar=user.avatar,
            is_admin=user.is_admin,
            role=user.role,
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
        ),
        token=token,
    )

@router.post("/login", response_model=UserWithToken)
async def login(
    user_data: UserLogin,
    db: AsyncSession = Depends(get_db)
):
    """Login with email and password."""
    # Find user by email
    result = await db.execute(
        select(User).where(User.email == user_data.email)
    )
    user = result.scalar_one_or_none()
    
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Create access token
    token = create_access_token(
        data={
            "sub": user.id,
            "email": user.email,
            "username": user.username,
        }
    )
    
    return UserWithToken(
        user=UserResponse(
            id=user.id,
            username=user.username,
            email=user.email,
            avatar=user.avatar,
            is_admin=user.is_admin,
            role=user.role,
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
        ),
        token=token,
    )

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: dict = Depends(__import__('app.core.security', fromlist=['get_current_user']).get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current authenticated user info."""
    result = await db.execute(
        select(User).where(User.id == current_user["id"])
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
        email=user.email,
        avatar=user.avatar,
        is_admin=user.is_admin,
        role=user.role,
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
