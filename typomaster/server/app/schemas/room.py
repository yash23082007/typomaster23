from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime

# Player schema
class Player(BaseModel):
    id: str
    username: str
    avatar: Optional[str] = None
    progress: float = 0.0
    wpm: float = 0.0
    accuracy: float = 100.0
    is_finished: bool = False
    finish_time: Optional[int] = None
    position: Optional[int] = None

# Room creation
class RoomCreate(BaseModel):
    name: str
    max_players: int = 4
    is_private: bool = False

# Room response
class RoomResponse(BaseModel):
    id: str
    name: str
    host_id: str
    players: List[Player]
    max_players: int
    status: str
    text: str
    is_private: bool
    invite_code: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Room list response
class RoomListResponse(BaseModel):
    rooms: List[RoomResponse]

# Join by code
class JoinByCode(BaseModel):
    code: str
