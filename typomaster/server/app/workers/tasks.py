"""
Celery background tasks for async processing.
"""
from celery import Celery
from datetime import datetime
from typing import Dict, List

from app.core.config import settings

# Create Celery app
celery_app = Celery(
    "typomaster",
    broker=settings.REDIS_URL,
    backend=settings.REDIS_URL,
)

# Configure Celery
celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_track_started=True,
    task_time_limit=300,  # 5 minutes max
    worker_prefetch_multiplier=1,
)


@celery_app.task
def process_session_analytics(session_id: str, user_id: str):
    """
    Process typing session analytics in the background.
    
    This task:
    - Calculates detailed statistics
    - Updates user's aggregate stats
    - Identifies weak keys
    - Generates recommendations
    """
    # This would normally use async SQLAlchemy
    # For Celery, we use sync operations
    print(f"Processing analytics for session {session_id}")
    
    # Placeholder for actual implementation
    return {
        "session_id": session_id,
        "processed": True,
        "timestamp": datetime.utcnow().isoformat(),
    }


@celery_app.task
def update_user_stats(user_id: str, session_data: dict):
    """
    Update user statistics after a typing session.
    """
    print(f"Updating stats for user {user_id}")
    
    # Calculate updates
    wpm = session_data.get("wpm", 0)
    accuracy = session_data.get("accuracy", 0)
    duration = session_data.get("duration", 0)
    
    return {
        "user_id": user_id,
        "updated": True,
        "session_wpm": wpm,
        "session_accuracy": accuracy,
    }


@celery_app.task
def analyze_weak_keys(user_id: str, keystrokes: List[dict]):
    """
    Analyze keystrokes to identify weak keys.
    """
    print(f"Analyzing weak keys for user {user_id}")
    
    # Aggregate errors by key
    error_counts: Dict[str, int] = {}
    total_counts: Dict[str, int] = {}
    
    for keystroke in keystrokes:
        key = keystroke.get("key", "").lower()
        if key and len(key) == 1:
            total_counts[key] = total_counts.get(key, 0) + 1
            if not keystroke.get("is_correct", True):
                error_counts[key] = error_counts.get(key, 0) + 1
    
    # Calculate error rates
    weak_keys = []
    for key, total in total_counts.items():
        if total >= 5:
            error_rate = error_counts.get(key, 0) / total
            if error_rate >= 0.1:
                weak_keys.append({
                    "key": key,
                    "error_rate": round(error_rate, 3),
                    "total_attempts": total,
                    "errors": error_counts.get(key, 0),
                })
    
    # Sort by error rate
    weak_keys.sort(key=lambda x: x["error_rate"], reverse=True)
    
    return {
        "user_id": user_id,
        "weak_keys": weak_keys[:10],
    }


@celery_app.task
def generate_practice_recommendations(user_id: str, weak_keys: List[str]):
    """
    Generate practice recommendations based on weak keys.
    """
    print(f"Generating recommendations for user {user_id}")
    
    recommendations = []
    
    # Group keys by keyboard position
    top_row = set("qwertyuiop")
    home_row = set("asdfghjkl;")
    bottom_row = set("zxcvbnm,./")
    
    top_row_weak = [k for k in weak_keys if k in top_row]
    home_row_weak = [k for k in weak_keys if k in home_row]
    bottom_row_weak = [k for k in weak_keys if k in bottom_row]
    
    if top_row_weak:
        recommendations.append({
            "type": "top_row",
            "keys": top_row_weak,
            "message": "Focus on reaching exercises for top row keys",
        })
    
    if home_row_weak:
        recommendations.append({
            "type": "home_row",
            "keys": home_row_weak,
            "message": "Review your home row finger positioning",
        })
    
    if bottom_row_weak:
        recommendations.append({
            "type": "bottom_row",
            "keys": bottom_row_weak,
            "message": "Practice bottom row reaches with proper technique",
        })
    
    return {
        "user_id": user_id,
        "recommendations": recommendations,
        "weak_keys": weak_keys,
    }


@celery_app.task
def cleanup_old_rooms():
    """
    Periodic task to clean up abandoned multiplayer rooms.
    """
    print("Cleaning up old rooms")
    # Would delete rooms older than 24 hours
    return {"cleaned": True, "timestamp": datetime.utcnow().isoformat()}


@celery_app.task
def send_daily_summary(user_id: str):
    """
    Send daily practice summary to user.
    """
    print(f"Sending daily summary to user {user_id}")
    # Would compile stats and send email/notification
    return {"sent": True, "user_id": user_id}


# Periodic task schedule
celery_app.conf.beat_schedule = {
    "cleanup-rooms-hourly": {
        "task": "app.workers.tasks.cleanup_old_rooms",
        "schedule": 3600.0,  # Every hour
    },
}
