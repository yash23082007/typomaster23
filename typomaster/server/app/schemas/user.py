from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# Auth schemas
class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    user_id: Optional[str] = None
    email: Optional[str] = None
    username: Optional[str] = None

# User response schemas
class UserStats(BaseModel):
    total_sessions: int = 0
    average_wpm: float = 0.0
    average_accuracy: float = 0.0
    total_words_typed: int = 0
    total_time_spent: int = 0
    best_wpm: int = 0
    current_streak: int = 0
    longest_streak: int = 0

class UserResponse(BaseModel):
    id: str
    username: str
    email: str
    avatar: Optional[str] = None
    is_admin: bool = False
    role: str = "user"
    stats: UserStats
    created_at: datetime

    class Config:
        from_attributes = True

class UserWithToken(BaseModel):
    user: UserResponse
    token: str

# Settings schemas
class AccessibilitySettings(BaseModel):
    font_size: str = "medium"
    font_family: str = "mono"
    high_contrast: bool = False
    reduced_motion: bool = False
    sound_enabled: bool = True
    sound_volume: float = 0.5
    line_height: str = "normal"
    cursor_style: str = "line"

class UserSettingsUpdate(BaseModel):
    settings: AccessibilitySettings
