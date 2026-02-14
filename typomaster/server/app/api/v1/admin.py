"""
Admin API routes for managing users and system settings.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, delete
from typing import List, Optional
from pydantic import BaseModel
from datetime import datetime, timedelta

from app.db.session import get_db
from app.db.models import User, TypingSession
from app.schemas.user import UserResponse, UserStats
from app.core.security import get_current_user, hash_password

router = APIRouter()

# Admin schemas
class AdminUserCreate(BaseModel):
    username: str
    email: str
    password: str
    is_admin: bool = False
    role: str = "user"

class AdminUserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    password: Optional[str] = None
    is_admin: Optional[bool] = None
    role: Optional[str] = None
    avatar: Optional[str] = None

class UserListResponse(BaseModel):
    users: List[UserResponse]
    total: int
    page: int
    per_page: int

class DashboardStats(BaseModel):
    total_users: int
    total_sessions: int
    active_users_today: int
    active_users_week: int
    average_wpm: float
    total_words_typed: int

# Dependency to check if user is admin
async def require_admin(
    current_user: User = Depends(get_current_user),
) -> User:
    if not current_user.is_admin and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    return current_user

@router.get("/dashboard", response_model=DashboardStats)
async def get_admin_dashboard(
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Get admin dashboard statistics."""
    # Total users
    result = await db.execute(select(func.count(User.id)))
    total_users = result.scalar() or 0
    
    # Total sessions
    result = await db.execute(select(func.count(TypingSession.id)))
    total_sessions = result.scalar() or 0
    
    # Active users today
    today = datetime.utcnow().date()
    result = await db.execute(
        select(func.count(func.distinct(TypingSession.user_id))).where(
            func.date(TypingSession.created_at) == today
        )
    )
    active_users_today = result.scalar() or 0
    
    # Active users this week
    week_ago = datetime.utcnow() - timedelta(days=7)
    result = await db.execute(
        select(func.count(func.distinct(TypingSession.user_id))).where(
            TypingSession.created_at >= week_ago
        )
    )
    active_users_week = result.scalar() or 0
    
    # Average WPM
    result = await db.execute(select(func.avg(TypingSession.wpm)))
    average_wpm = result.scalar() or 0.0
    
    # Total words typed
    result = await db.execute(select(func.sum(User.total_words_typed)))
    total_words_typed = result.scalar() or 0
    
    return DashboardStats(
        total_users=total_users,
        total_sessions=total_sessions,
        active_users_today=active_users_today,
        active_users_week=active_users_week,
        average_wpm=round(average_wpm, 2),
        total_words_typed=total_words_typed,
    )

@router.get("/users", response_model=UserListResponse)
async def list_users(
    page: int = 1,
    per_page: int = 20,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """List all users with pagination."""
    offset = (page - 1) * per_page
    
    query = select(User)
    count_query = select(func.count(User.id))
    
    if search:
        search_filter = f"%{search}%"
        query = query.where(
            (User.username.ilike(search_filter)) | 
            (User.email.ilike(search_filter))
        )
        count_query = count_query.where(
            (User.username.ilike(search_filter)) | 
            (User.email.ilike(search_filter))
        )
    
    # Get total count
    result = await db.execute(count_query)
    total = result.scalar() or 0
    
    # Get users
    query = query.offset(offset).limit(per_page).order_by(User.created_at.desc())
    result = await db.execute(query)
    users = result.scalars().all()
    
    return UserListResponse(
        users=[
            UserResponse(
                id=u.id,
                username=u.username,
                email=u.email,
                avatar=u.avatar,
                is_admin=u.is_admin,
                role=u.role,
                stats=UserStats(
                    total_sessions=u.total_sessions,
                    average_wpm=u.average_wpm,
                    average_accuracy=u.average_accuracy,
                    total_words_typed=u.total_words_typed,
                    total_time_spent=u.total_time_spent,
                    best_wpm=u.best_wpm,
                    current_streak=u.current_streak,
                    longest_streak=u.longest_streak,
                ),
                created_at=u.created_at,
            )
            for u in users
        ],
        total=total,
        page=page,
        per_page=per_page,
    )

@router.post("/users", response_model=UserResponse)
async def create_user(
    user_data: AdminUserCreate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Create a new user (admin only)."""
    # Check if email exists
    result = await db.execute(select(User).where(User.email == user_data.email))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Check if username exists
    result = await db.execute(select(User).where(User.username == user_data.username))
    if result.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    user = User(
        username=user_data.username,
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        is_admin=user_data.is_admin,
        role=user_data.role,
    )
    
    db.add(user)
    await db.commit()
    await db.refresh(user)
    
    return UserResponse(
        id=user.id,
        username=user.username,
        email=user.email,
        avatar=user.avatar,
        is_admin=user.is_admin,
        role=user.role,
        stats=UserStats(),
        created_at=user.created_at,
    )

@router.get("/users/{user_id}", response_model=UserResponse)
async def get_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Get a specific user by ID."""
    result = await db.execute(select(User).where(User.id == user_id))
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

@router.patch("/users/{user_id}", response_model=UserResponse)
async def update_user(
    user_id: str,
    user_data: AdminUserUpdate,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Update a user (admin only)."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Update fields
    if user_data.username is not None:
        # Check if username is taken by another user
        result = await db.execute(
            select(User).where(User.username == user_data.username, User.id != user_id)
        )
        if result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username already taken"
            )
        user.username = user_data.username
    
    if user_data.email is not None:
        # Check if email is taken by another user
        result = await db.execute(
            select(User).where(User.email == user_data.email, User.id != user_id)
        )
        if result.scalar_one_or_none():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered"
            )
        user.email = user_data.email
    
    if user_data.password is not None:
        user.password_hash = hash_password(user_data.password)
    
    if user_data.is_admin is not None:
        user.is_admin = user_data.is_admin
    
    if user_data.role is not None:
        user.role = user_data.role
    
    if user_data.avatar is not None:
        user.avatar = user_data.avatar
    
    await db.commit()
    await db.refresh(user)
    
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

@router.delete("/users/{user_id}")
async def delete_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
    admin: User = Depends(require_admin),
):
    """Delete a user (admin only)."""
    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Prevent self-deletion
    if user.id == admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot delete your own account"
        )
    
    # Delete user's sessions first
    await db.execute(delete(TypingSession).where(TypingSession.user_id == user_id))
    
    # Delete user
    await db.delete(user)
    await db.commit()
    
    return {"message": "User deleted successfully"}


# Seed admin account endpoint (should be called once during setup)
@router.post("/seed-admin")
async def seed_admin_account(
    db: AsyncSession = Depends(get_db),
):
    """
    Create the default admin account if it doesn't exist.
    Default credentials: admin@typomaster.com / Admin123!
    """
    admin_email = "admin@typomaster.com"
    
    # Check if admin already exists
    result = await db.execute(select(User).where(User.email == admin_email))
    if result.scalar_one_or_none():
        return {"message": "Admin account already exists", "email": admin_email}
    
    # Create admin user
    admin_user = User(
        username="admin",
        email=admin_email,
        password_hash=hash_password("Admin123!"),
        is_admin=True,
        role="admin",
    )
    
    db.add(admin_user)
    await db.commit()
    
    return {
        "message": "Admin account created successfully",
        "email": admin_email,
        "password": "Admin123!",
        "warning": "Please change the default password immediately!"
    }
