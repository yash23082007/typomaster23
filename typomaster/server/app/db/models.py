from datetime import datetime
from typing import List, Optional
from sqlalchemy import String, Text, Integer, Float, Boolean, DateTime, JSON
from sqlalchemy.orm import Mapped, mapped_column
from app.db.session import Base
import uuid


def generate_uuid() -> str:
    return str(uuid.uuid4())


class TypingSession(Base):
    __tablename__ = "typing_sessions"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    session_token: Mapped[Optional[str]] = mapped_column(String(64), nullable=True, index=True)

    # Text
    text: Mapped[str] = mapped_column(Text)
    text_difficulty: Mapped[str] = mapped_column(String(20), default="medium")
    text_category: Mapped[str] = mapped_column(String(50), default="common")
    language: Mapped[str] = mapped_column(String(10), default="en")

    # Stats
    wpm: Mapped[float] = mapped_column(Float)
    raw_wpm: Mapped[float] = mapped_column(Float, default=0.0)
    accuracy: Mapped[float] = mapped_column(Float)
    consistency: Mapped[float] = mapped_column(Float, default=0.0)
    duration: Mapped[int] = mapped_column(Integer)  # milliseconds
    error_count: Mapped[int] = mapped_column(Integer, default=0)
    correct_chars: Mapped[int] = mapped_column(Integer, default=0)
    total_chars: Mapped[int] = mapped_column(Integer, default=0)

    # Mode info
    mode: Mapped[str] = mapped_column(String(20), default="timed")  # timed, words, zen, quote
    mode_value: Mapped[int] = mapped_column(Integer, default=30)  # seconds or word count

    # Keystroke data (for replay & analytics)
    keystrokes: Mapped[dict] = mapped_column(JSON, default=list)
    error_positions: Mapped[dict] = mapped_column(JSON, default=list)
    wpm_over_time: Mapped[dict] = mapped_column(JSON, default=list)

    # Timestamps
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class TextSnippet(Base):
    """Pre-loaded text snippets for typing tests."""
    __tablename__ = "text_snippets"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    content: Mapped[str] = mapped_column(Text)
    source: Mapped[str] = mapped_column(String(200), default="unknown")
    category: Mapped[str] = mapped_column(String(50), default="common")
    difficulty: Mapped[str] = mapped_column(String(20), default="medium")
    language: Mapped[str] = mapped_column(String(10), default="en")
    word_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class DailyChallenge(Base):
    """Daily typing challenges."""
    __tablename__ = "daily_challenges"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=generate_uuid)
    date: Mapped[str] = mapped_column(String(10), unique=True, index=True)  # YYYY-MM-DD
    text: Mapped[str] = mapped_column(Text)
    difficulty: Mapped[str] = mapped_column(String(20), default="medium")
    theme: Mapped[str] = mapped_column(String(100), default="general")
    participant_count: Mapped[int] = mapped_column(Integer, default=0)
    average_wpm: Mapped[float] = mapped_column(Float, default=0.0)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)
