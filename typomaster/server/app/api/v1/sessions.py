from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional

from app.db.session import get_db
from app.db.models import TypingSession
from app.schemas.session import (
    SessionCreate,
    SessionResponse,
    SessionSummary,
    SessionWithReplay,
    PaginatedSessions,
)

router = APIRouter()


@router.post("", response_model=SessionResponse)
async def create_session(
    session_data: SessionCreate,
    db: AsyncSession = Depends(get_db),
):
    """Save a typing session (no login required)."""
    # If char_errors provided, store it in keystrokes field as a dict
    # This is used by the heatmap endpoint later
    keystroke_data = session_data.char_errors or session_data.keystrokes or []

    session = TypingSession(
        session_token=session_data.session_token,
        text=session_data.text,
        wpm=session_data.wpm,
        raw_wpm=session_data.raw_wpm,
        accuracy=session_data.accuracy,
        consistency=session_data.consistency,
        duration=session_data.duration,
        error_count=session_data.error_count,
        correct_chars=session_data.correct_chars,
        total_chars=session_data.total_chars,
        text_difficulty=session_data.text_difficulty,
        text_category=session_data.text_category,
        language=session_data.language,
        mode=session_data.mode,
        mode_value=session_data.mode_value,
        keystrokes=keystroke_data,
        error_positions=session_data.error_positions or [],
        wpm_over_time=session_data.wpm_over_time or [],
    )

    db.add(session)
    await db.commit()
    await db.refresh(session)

    return SessionResponse(
        id=session.id,
        session_token=session.session_token,
        text=session.text,
        wpm=session.wpm,
        raw_wpm=session.raw_wpm,
        accuracy=session.accuracy,
        consistency=session.consistency,
        duration=session.duration,
        error_count=session.error_count,
        correct_chars=session.correct_chars,
        total_chars=session.total_chars,
        text_difficulty=session.text_difficulty,
        text_category=session.text_category,
        mode=session.mode,
        mode_value=session.mode_value,
        created_at=session.created_at,
    )


@router.get("", response_model=PaginatedSessions)
async def get_sessions(
    session_token: Optional[str] = Query(None),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Get typing sessions. Optionally filter by session_token."""
    query = select(TypingSession)
    count_query = select(func.count()).select_from(TypingSession)

    if session_token:
        query = query.where(TypingSession.session_token == session_token)
        count_query = count_query.where(TypingSession.session_token == session_token)

    count_result = await db.execute(count_query)
    total = count_result.scalar() or 0

    offset = (page - 1) * page_size
    result = await db.execute(
        query.order_by(TypingSession.created_at.desc())
        .offset(offset)
        .limit(page_size)
    )
    sessions = result.scalars().all()

    return PaginatedSessions(
        items=[
            SessionSummary(
                id=s.id,
                wpm=s.wpm,
                raw_wpm=s.raw_wpm,
                accuracy=s.accuracy,
                consistency=s.consistency,
                duration=s.duration,
                text_length=len(s.text),
                error_count=s.error_count,
                mode=s.mode,
                mode_value=s.mode_value,
                created_at=s.created_at,
            )
            for s in sessions
        ],
        total=total,
        page=page,
        page_size=page_size,
        total_pages=max(1, (total + page_size - 1) // page_size),
    )


@router.get("/{session_id}", response_model=SessionWithReplay)
async def get_session(
    session_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get a single session with replay data."""
    result = await db.execute(
        select(TypingSession).where(TypingSession.id == session_id)
    )
    session = result.scalar_one_or_none()

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )

    return SessionWithReplay(
        id=session.id,
        session_token=session.session_token,
        text=session.text,
        wpm=session.wpm,
        raw_wpm=session.raw_wpm,
        accuracy=session.accuracy,
        consistency=session.consistency,
        duration=session.duration,
        error_count=session.error_count,
        correct_chars=session.correct_chars,
        total_chars=session.total_chars,
        text_difficulty=session.text_difficulty,
        text_category=session.text_category,
        mode=session.mode,
        mode_value=session.mode_value,
        created_at=session.created_at,
        keystrokes=session.keystrokes,
        error_positions=session.error_positions,
        wpm_over_time=session.wpm_over_time,
    )
