from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime


class Keystroke(BaseModel):
    key: str
    timestamp: int = 0
    is_correct: bool = True
    expected: str = ""
    position: int = 0
    flight_time: int = 0
    dwell_time: Optional[int] = None


class SessionCreate(BaseModel):
    text: str
    wpm: float
    raw_wpm: float = 0.0
    accuracy: float
    consistency: float = 0.0
    duration: int = 0
    error_count: int = 0
    correct_chars: int = 0
    total_chars: int = 0
    text_difficulty: str = "medium"
    text_category: str = "common"
    language: str = "en"
    mode: str = "timed"
    mode_value: int = 30
    session_token: Optional[str] = None

    # Accept both formats — strict keystroke list or loose dict
    keystrokes: Any = []
    error_positions: Any = []
    wpm_over_time: Any = []

    # Frontend sends char_errors as {key: {correct, total}}
    char_errors: Optional[Dict[str, Dict[str, int]]] = None


class SessionResponse(BaseModel):
    id: str
    session_token: Optional[str] = None
    text: str
    wpm: float
    raw_wpm: float
    accuracy: float
    consistency: float
    duration: int
    error_count: int
    correct_chars: int
    total_chars: int
    text_difficulty: str
    text_category: str
    mode: str
    mode_value: int
    created_at: datetime

    class Config:
        from_attributes = True


class SessionSummary(BaseModel):
    id: str
    wpm: float
    raw_wpm: float
    accuracy: float
    consistency: float
    duration: int
    text_length: int
    error_count: int
    mode: str
    mode_value: int
    created_at: datetime

    class Config:
        from_attributes = True


class SessionWithReplay(SessionResponse):
    keystrokes: Any = []
    error_positions: Any = []
    wpm_over_time: Any = []


class PaginatedSessions(BaseModel):
    items: List[SessionSummary]
    total: int
    page: int
    page_size: int
    total_pages: int
