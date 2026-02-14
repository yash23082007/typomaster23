from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional, Dict

from app.db.session import get_db
from app.db.models import TypingSession

router = APIRouter()


@router.get("")
async def get_analytics(
    session_token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """Get analytics. If session_token provided, returns personal stats."""
    query = select(TypingSession).order_by(TypingSession.created_at.desc()).limit(50)

    if session_token:
        query = select(TypingSession).where(
            TypingSession.session_token == session_token
        ).order_by(TypingSession.created_at.desc()).limit(50)

    result = await db.execute(query)
    sessions = result.scalars().all()

    if not sessions:
        return {
            "stats": {
                "total_sessions": 0,
                "average_wpm": 0,
                "average_accuracy": 0,
                "best_wpm": 0,
                "total_time": 0,
                "total_chars": 0,
            },
            "wpm_history": [],
            "recent_sessions": [],
        }

    total_wpm = sum(s.wpm for s in sessions)
    total_accuracy = sum(s.accuracy for s in sessions)
    best_wpm = max(s.wpm for s in sessions)
    total_time = sum(s.duration for s in sessions)
    total_chars = sum(s.correct_chars for s in sessions)

    wpm_history = [
        {
            "timestamp": int(s.created_at.timestamp() * 1000) if s.created_at else 0,
            "wpm": round(s.wpm, 1),
            "raw_wpm": round(s.raw_wpm, 1) if s.raw_wpm else 0,
            "accuracy": round(s.accuracy, 1),
        }
        for s in reversed(sessions)
    ]

    recent_sessions = [
        {
            "id": s.id,
            "wpm": round(s.wpm, 1),
            "raw_wpm": round(s.raw_wpm, 1) if s.raw_wpm else 0,
            "accuracy": round(s.accuracy, 1),
            "consistency": round(s.consistency, 1) if s.consistency else 0,
            "duration": s.duration,
            "mode": s.mode,
            "mode_value": s.mode_value,
            "created_at": s.created_at.isoformat() if s.created_at else "",
        }
        for s in sessions[:10]
    ]

    return {
        "stats": {
            "total_sessions": len(sessions),
            "average_wpm": round(total_wpm / len(sessions), 1),
            "average_accuracy": round(total_accuracy / len(sessions), 1),
            "best_wpm": round(best_wpm, 1),
            "total_time": total_time,
            "total_chars": total_chars,
        },
        "wpm_history": wpm_history,
        "recent_sessions": recent_sessions,
    }


@router.get("/heatmap")
async def get_heatmap_data(
    session_token: Optional[str] = Query(None),
    db: AsyncSession = Depends(get_db),
):
    """
    Get keyboard heatmap data — works with two data sources:
    1. char_errors field (from frontend: {key: {correct, total}})
    2. Full text comparison from stored sessions
    """
    query = select(TypingSession).order_by(TypingSession.created_at.desc()).limit(30)

    if session_token:
        query = select(TypingSession).where(
            TypingSession.session_token == session_token
        ).order_by(TypingSession.created_at.desc()).limit(30)

    result = await db.execute(query)
    sessions = result.scalars().all()

    keys: Dict[str, Dict] = {}

    for session in sessions:
        # Method 1: Use char_errors if stored in keystrokes field
        # Frontend sends {key: {correct, total}} in char_errors
        if isinstance(session.keystrokes, dict):
            for key, data in session.keystrokes.items():
                k = key.lower()
                if len(k) != 1:
                    continue
                if k not in keys:
                    keys[k] = {"correct": 0, "total": 0}
                keys[k]["correct"] += data.get("correct", 0)
                keys[k]["total"] += data.get("total", 0)
        elif isinstance(session.keystrokes, list):
            # Method 2: Parse keystroke list [{key, is_correct}]
            for ks in session.keystrokes:
                k = ks.get("key", "").lower()
                if not k or len(k) != 1:
                    continue
                if k not in keys:
                    keys[k] = {"correct": 0, "total": 0}
                keys[k]["total"] += 1
                if ks.get("is_correct", True):
                    keys[k]["correct"] += 1

        # Method 3: Derive from text comparison (always available)
        if not keys and session.text:
            # This is a fallback — we estimate from text content
            for ch in session.text.lower():
                if ch.isalpha():
                    if ch not in keys:
                        keys[ch] = {"correct": 0, "total": 0}
                    keys[ch]["total"] += 1
                    # Assume correct based on overall accuracy
                    if session.accuracy and session.accuracy > 0:
                        keys[ch]["correct"] += 1 if (session.accuracy / 100) > 0.5 else 0

    return {
        "keys": keys,
        "total_sessions": len(sessions),
    }
