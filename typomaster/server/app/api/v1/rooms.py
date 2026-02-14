from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import random
import string

from app.db.session import get_db
from app.db.models import Room
from app.schemas.room import RoomCreate, RoomResponse, Player
from app.core.security import get_current_user

router = APIRouter()

def generate_invite_code() -> str:
    """Generate a random 6-character invite code."""
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))

@router.post("", response_model=RoomResponse)
async def create_room(
    room_data: RoomCreate,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Create a new multiplayer room."""
    # Generate invite code if private
    invite_code = generate_invite_code() if room_data.is_private else None
    
    # Create host player
    host_player = {
        "id": current_user["id"],
        "username": current_user["username"],
        "avatar": None,
        "progress": 0.0,
        "wpm": 0.0,
        "accuracy": 100.0,
        "is_finished": False,
        "finish_time": None,
        "position": None,
    }
    
    # Sample texts for races
    race_texts = [
        "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet.",
        "Programming is the process of creating instructions for computers. It requires logical thinking and creativity.",
        "Technology has transformed how we communicate and work. The internet connects billions of people worldwide.",
    ]
    
    room = Room(
        name=room_data.name,
        host_id=current_user["id"],
        max_players=room_data.max_players,
        is_private=room_data.is_private,
        invite_code=invite_code,
        text=random.choice(race_texts),
        players=[host_player],
    )
    
    db.add(room)
    await db.commit()
    await db.refresh(room)
    
    return RoomResponse(
        id=room.id,
        name=room.name,
        host_id=room.host_id,
        players=[Player(**p) for p in room.players],
        max_players=room.max_players,
        status=room.status,
        text=room.text,
        is_private=room.is_private,
        invite_code=room.invite_code,
        created_at=room.created_at,
    )

@router.get("")
async def get_rooms(
    db: AsyncSession = Depends(get_db)
):
    """Get all public rooms that are waiting for players."""
    result = await db.execute(
        select(Room).where(
            Room.is_private == False,
            Room.status.in_(["waiting", "countdown"])
        )
    )
    rooms = result.scalars().all()
    
    return [
        RoomResponse(
            id=room.id,
            name=room.name,
            host_id=room.host_id,
            players=[Player(**p) for p in room.players],
            max_players=room.max_players,
            status=room.status,
            text="",  # Don't reveal text before race
            is_private=room.is_private,
            invite_code=None,
            created_at=room.created_at,
        )
        for room in rooms
    ]

@router.get("/{room_id}", response_model=RoomResponse)
async def get_room(
    room_id: str,
    db: AsyncSession = Depends(get_db)
):
    """Get room details by ID."""
    result = await db.execute(
        select(Room).where(Room.id == room_id)
    )
    room = result.scalar_one_or_none()
    
    if not room:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Room not found"
        )
    
    return RoomResponse(
        id=room.id,
        name=room.name,
        host_id=room.host_id,
        players=[Player(**p) for p in room.players],
        max_players=room.max_players,
        status=room.status,
        text=room.text if room.status in ["racing", "finished"] else "",
        is_private=room.is_private,
        invite_code=room.invite_code,
        created_at=room.created_at,
    )

@router.post("/join/{invite_code}", response_model=RoomResponse)
async def join_room_by_code(
    invite_code: str,
    current_user: dict = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """Join a private room using invite code."""
    result = await db.execute(
        select(Room).where(Room.invite_code == invite_code.upper())
    )
    room = result.scalar_one_or_none()
    
    if not room:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid invite code"
        )
    
    if room.status != "waiting":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Room is not accepting players"
        )
    
    if len(room.players) >= room.max_players:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Room is full"
        )
    
    # Check if already in room
    if any(p["id"] == current_user["id"] for p in room.players):
        pass  # Already in room, just return it
    else:
        # Add player
        new_player = {
            "id": current_user["id"],
            "username": current_user["username"],
            "avatar": None,
            "progress": 0.0,
            "wpm": 0.0,
            "accuracy": 100.0,
            "is_finished": False,
            "finish_time": None,
            "position": None,
        }
        room.players = room.players + [new_player]
        await db.commit()
        await db.refresh(room)
    
    return RoomResponse(
        id=room.id,
        name=room.name,
        host_id=room.host_id,
        players=[Player(**p) for p in room.players],
        max_players=room.max_players,
        status=room.status,
        text="",
        is_private=room.is_private,
        invite_code=room.invite_code,
        created_at=room.created_at,
    )
