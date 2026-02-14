from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc

from app.db.session import get_db
from app.db.models import TypingSession

router = APIRouter()


@router.get("")
async def get_leaderboard(
    mode: str = Query("timed", description="Filter by mode"),
    mode_value: int = Query(30, description="Filter by mode value"),
    limit: int = Query(50, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
):
    """Get global leaderboard (top WPM scores)."""
    result = await db.execute(
        select(TypingSession)
        .where(TypingSession.mode == mode)
        .where(TypingSession.mode_value == mode_value)
        .where(TypingSession.accuracy >= 80)  # Minimum accuracy threshold
        .order_by(desc(TypingSession.wpm))
        .limit(limit)
    )
    sessions = result.scalars().all()

    entries = []
    for i, s in enumerate(sessions, 1):
        entries.append({
            "rank": i,
            "id": s.id,
            "wpm": round(s.wpm, 1),
            "raw_wpm": round(s.raw_wpm, 1),
            "accuracy": round(s.accuracy, 1),
            "consistency": round(s.consistency, 1),
            "duration": s.duration,
            "mode": s.mode,
            "mode_value": s.mode_value,
            "created_at": s.created_at.isoformat(),
        })

    return {
        "entries": entries,
        "total": len(entries),
        "mode": mode,
        "mode_value": mode_value,
    }


@router.get("/stats")
async def get_global_stats(
    db: AsyncSession = Depends(get_db),
):
    """Get global platform statistics."""
    total_sessions = await db.execute(
        select(func.count()).select_from(TypingSession)
    )
    avg_wpm = await db.execute(
        select(func.avg(TypingSession.wpm))
    )
    max_wpm = await db.execute(
        select(func.max(TypingSession.wpm))
    )
    total_chars = await db.execute(
        select(func.sum(TypingSession.correct_chars))
    )

    return {
        "total_sessions": total_sessions.scalar() or 0,
        "average_wpm": round(avg_wpm.scalar() or 0, 1),
        "highest_wpm": round(max_wpm.scalar() or 0, 1),
        "total_characters_typed": total_chars.scalar() or 0,
    }
