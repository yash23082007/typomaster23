"""
WebSocket Connection Manager for Real-Time Multiplayer Racing.

This module provides a high-performance WebSocket manager with Redis integration
for managing room state and broadcasting player updates in real-time.
"""
import asyncio
import json
import logging
from datetime import datetime
from typing import Dict, List, Optional, Set, TYPE_CHECKING
from dataclasses import dataclass, asdict

from fastapi import WebSocket, WebSocketDisconnect

try:
    import redis.asyncio as aioredis
    REDIS_AVAILABLE = True
except ImportError:
    aioredis = None  # type: ignore
    REDIS_AVAILABLE = False

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass
class PlayerState:
    """Represents a player's current state in a race."""
    user_id: str
    username: str
    progress: float = 0.0
    wpm: float = 0.0
    accuracy: float = 100.0
    is_finished: bool = False
    finish_time: Optional[float] = None
    position: Optional[int] = None
    connected_at: float = 0.0
    
    def to_dict(self) -> dict:
        return asdict(self)
    
    def to_minimal(self) -> dict:
        """Return minimal data for broadcasting."""
        return {
            "u": self.user_id,
            "p": round(self.progress, 1),
            "w": round(self.wpm),
            "a": round(self.accuracy, 1),
            "f": self.is_finished,
        }


class ConnectionManager:
    """
    Manages WebSocket connections for multiplayer rooms.
    
    Features:
    - Room-based connection grouping
    - Redis-backed state persistence (optional)
    - Efficient broadcast to room participants
    - Automatic cleanup on disconnect
    """
    
    def __init__(self):
        # room_id -> set of (user_id, WebSocket)
        self._connections: Dict[str, Dict[str, WebSocket]] = {}
        # room_id -> Dict[user_id, PlayerState]
        self._room_states: Dict[str, Dict[str, PlayerState]] = {}
        # Redis client (lazy initialized)
        self._redis = None
        # Lock for thread-safe operations
        self._lock = asyncio.Lock()
        
    async def get_redis(self):
        """Get or create Redis connection. Returns None if Redis unavailable."""
        if not REDIS_AVAILABLE:
            return None
        if self._redis is None:
            try:
                self._redis = aioredis.from_url(
                    settings.REDIS_URL,
                    encoding="utf-8",
                    decode_responses=True
                )
                # Test connection
                await self._redis.ping()
            except Exception as e:
                logger.warning(f"Redis unavailable, running without persistence: {e}")
                self._redis = None
        return self._redis
    
    async def connect(
        self, 
        websocket: WebSocket, 
        room_id: str, 
        user_id: str,
        username: str
    ) -> bool:
        """
        Accept a WebSocket connection and add to room.
        
        Returns True if connection was successful.
        """
        try:
            await websocket.accept()
            
            async with self._lock:
                # Initialize room if needed
                if room_id not in self._connections:
                    self._connections[room_id] = {}
                    self._room_states[room_id] = {}
                
                # Check if user already connected (handle reconnection)
                if user_id in self._connections[room_id]:
                    old_ws = self._connections[room_id][user_id]
                    try:
                        await old_ws.close()
                    except Exception:
                        pass
                
                # Add new connection
                self._connections[room_id][user_id] = websocket
                
                # Create player state
                player_state = PlayerState(
                    user_id=user_id,
                    username=username,
                    connected_at=datetime.utcnow().timestamp()
                )
                self._room_states[room_id][user_id] = player_state
                
                # Persist to Redis
                await self._save_player_to_redis(room_id, player_state)
            
            logger.info(f"User {user_id} connected to room {room_id}")
            return True
            
        except Exception as e:
            logger.error(f"Connection error for user {user_id}: {e}")
            return False
    
    async def disconnect(self, room_id: str, user_id: str):
        """Remove a connection from a room."""
        async with self._lock:
            if room_id in self._connections:
                if user_id in self._connections[room_id]:
                    del self._connections[room_id][user_id]
                    
                if user_id in self._room_states.get(room_id, {}):
                    del self._room_states[room_id][user_id]
                
                # Clean up empty rooms
                if not self._connections[room_id]:
                    del self._connections[room_id]
                    if room_id in self._room_states:
                        del self._room_states[room_id]
                    # Clean Redis
                    await self._clear_room_redis(room_id)
                else:
                    # Remove player from Redis
                    await self._remove_player_from_redis(room_id, user_id)
        
        logger.info(f"User {user_id} disconnected from room {room_id}")
    
    async def update_player_progress(
        self,
        room_id: str,
        user_id: str,
        progress: float,
        wpm: float,
        accuracy: float = 100.0
    ):
        """Update a player's progress and persist to Redis."""
        if room_id not in self._room_states:
            return
        
        if user_id not in self._room_states[room_id]:
            return
        
        player = self._room_states[room_id][user_id]
        player.progress = progress
        player.wpm = wpm
        player.accuracy = accuracy
        
        # Check if player finished
        if progress >= 100 and not player.is_finished:
            player.is_finished = True
            player.finish_time = datetime.utcnow().timestamp()
            # Calculate position
            finished_count = sum(
                1 for p in self._room_states[room_id].values() 
                if p.is_finished
            )
            player.position = finished_count
        
        # Persist to Redis (async, non-blocking)
        asyncio.create_task(self._save_player_to_redis(room_id, player))
    
    async def broadcast(
        self, 
        room_id: str, 
        message: dict,
        exclude_user: Optional[str] = None
    ):
        """
        Broadcast a message to all connections in a room.
        
        Args:
            room_id: The room to broadcast to
            message: JSON-serializable message
            exclude_user: Optional user_id to exclude from broadcast
        """
        if room_id not in self._connections:
            return
        
        data = json.dumps(message)
        disconnected = []
        
        for user_id, websocket in self._connections[room_id].items():
            if exclude_user and user_id == exclude_user:
                continue
            try:
                await websocket.send_text(data)
            except Exception as e:
                logger.warning(f"Failed to send to {user_id}: {e}")
                disconnected.append(user_id)
        
        # Clean up disconnected users
        for user_id in disconnected:
            await self.disconnect(room_id, user_id)
    
    async def broadcast_player_update(
        self,
        room_id: str,
        user_id: str,
        exclude_sender: bool = True
    ):
        """Broadcast a player's current state to the room."""
        if room_id not in self._room_states:
            return
        
        if user_id not in self._room_states[room_id]:
            return
        
        player = self._room_states[room_id][user_id]
        message = {
            "t": "update",  # type
            **player.to_minimal()
        }
        
        await self.broadcast(
            room_id, 
            message, 
            exclude_user=user_id if exclude_sender else None
        )
    
    async def broadcast_room_state(self, room_id: str):
        """Broadcast the full room state to all participants."""
        if room_id not in self._room_states:
            return
        
        players_data = [
            p.to_minimal() 
            for p in self._room_states[room_id].values()
        ]
        
        message = {
            "t": "room_state",
            "players": players_data
        }
        
        await self.broadcast(room_id, message)
    
    async def send_to_user(self, room_id: str, user_id: str, message: dict):
        """Send a message to a specific user."""
        if room_id not in self._connections:
            return
        
        if user_id not in self._connections[room_id]:
            return
        
        try:
            websocket = self._connections[room_id][user_id]
            await websocket.send_text(json.dumps(message))
        except Exception as e:
            logger.warning(f"Failed to send to user {user_id}: {e}")
            await self.disconnect(room_id, user_id)
    
    def get_room_players(self, room_id: str) -> List[PlayerState]:
        """Get all players in a room."""
        if room_id not in self._room_states:
            return []
        return list(self._room_states[room_id].values())
    
    def get_player_count(self, room_id: str) -> int:
        """Get the number of players in a room."""
        if room_id not in self._connections:
            return 0
        return len(self._connections[room_id])
    
    def is_room_active(self, room_id: str) -> bool:
        """Check if a room has active connections."""
        return room_id in self._connections and len(self._connections[room_id]) > 0
    
    # ==================== Redis Operations ====================
    
    async def _save_player_to_redis(self, room_id: str, player: PlayerState):
        """Save player state to Redis hash."""
        try:
            r = await self.get_redis()
            if r is None:
                return
            key = f"room:{room_id}"
            await r.hset(key, player.user_id, json.dumps(player.to_dict()))
            # Set TTL of 1 hour for auto-cleanup
            await r.expire(key, 3600)
        except Exception as e:
            logger.error(f"Redis save error: {e}")
    
    async def _remove_player_from_redis(self, room_id: str, user_id: str):
        """Remove a player from Redis hash."""
        try:
            r = await self.get_redis()
            if r is None:
                return
            await r.hdel(f"room:{room_id}", user_id)
        except Exception as e:
            logger.error(f"Redis remove error: {e}")
    
    async def _clear_room_redis(self, room_id: str):
        """Clear all room data from Redis."""
        try:
            r = await self.get_redis()
            if r is None:
                return
            await r.delete(f"room:{room_id}")
        except Exception as e:
            logger.error(f"Redis clear error: {e}")
    
    async def get_room_state_from_redis(self, room_id: str) -> Dict[str, PlayerState]:
        """Retrieve room state from Redis (for recovery)."""
        try:
            r = await self.get_redis()
            if r is None:
                return {}
            data = await r.hgetall(f"room:{room_id}")
            players = {}
            for user_id, player_json in data.items():
                player_data = json.loads(player_json)
                players[user_id] = PlayerState(**player_data)
            return players
        except Exception as e:
            logger.error(f"Redis get error: {e}")
            return {}
    
    async def close(self):
        """Close all connections and cleanup."""
        if self._redis:
            await self._redis.close()


# Global instance
manager = ConnectionManager()
