"""
Multiplayer WebSocket API for Real-Time Racing.

This module provides the WebSocket endpoint for multiplayer typing races,
handling player connections, progress updates, and race events.
"""
import json
import logging
from typing import Optional
from datetime import datetime

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, HTTPException, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_db
from app.services.websocket_manager import manager, PlayerState

logger = logging.getLogger(__name__)
router = APIRouter()


@router.websocket("/ws/{room_id}/{user_id}")
async def websocket_endpoint(
    websocket: WebSocket,
    room_id: str,
    user_id: str,
    username: str = Query(default="Anonymous"),
):
    """
    WebSocket endpoint for multiplayer room connections.
    
    URL: ws://host/api/v1/multiplayer/ws/{room_id}/{user_id}?username=PlayerName
    
    Message Protocol (JSON):
    
    Client -> Server:
        Update progress:
        { "t": "update", "p": 45.5, "w": 72 }
        
        Ready status:
        { "t": "ready", "ready": true }
        
        Start race (host only):
        { "t": "start" }
        
        Chat message:
        { "t": "chat", "msg": "Hello!" }
    
    Server -> Client:
        Player joined:
        { "t": "joined", "u": "user_id", "name": "username" }
        
        Player left:
        { "t": "left", "u": "user_id" }
        
        Progress update:
        { "t": "update", "u": "user_id", "p": 45.5, "w": 72, "a": 98.5, "f": false }
        
        Room state:
        { "t": "room_state", "players": [...] }
        
        Race countdown:
        { "t": "countdown", "value": 3 }
        
        Race start:
        { "t": "race_start", "text": "The typing text..." }
        
        Race end:
        { "t": "race_end", "rankings": [...] }
        
        Player finished:
        { "t": "finished", "u": "user_id", "pos": 1, "w": 85, "a": 97.2 }
        
        Error:
        { "t": "error", "msg": "Error message" }
    """
    
    # Connect to room
    connected = await manager.connect(websocket, room_id, user_id, username)
    if not connected:
        return
    
    try:
        # Broadcast user joined to room
        await manager.broadcast(
            room_id,
            {
                "t": "joined",
                "u": user_id,
                "name": username,
                "count": manager.get_player_count(room_id)
            },
            exclude_user=user_id
        )
        
        # Send current room state to the new user
        players = manager.get_room_players(room_id)
        await manager.send_to_user(
            room_id,
            user_id,
            {
                "t": "room_state",
                "players": [p.to_minimal() for p in players]
            }
        )
        
        # Listen for messages
        while True:
            try:
                data = await websocket.receive_text()
                message = json.loads(data)
                await handle_message(room_id, user_id, message)
            except json.JSONDecodeError:
                await manager.send_to_user(
                    room_id,
                    user_id,
                    {"t": "error", "msg": "Invalid JSON"}
                )
                
    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected: {user_id} from room {room_id}")
    except Exception as e:
        logger.error(f"WebSocket error for {user_id}: {e}")
    finally:
        # Disconnect and notify others
        await manager.disconnect(room_id, user_id)
        
        # Broadcast user left
        if manager.is_room_active(room_id):
            await manager.broadcast(
                room_id,
                {
                    "t": "left",
                    "u": user_id,
                    "count": manager.get_player_count(room_id)
                }
            )


async def handle_message(room_id: str, user_id: str, message: dict):
    """Handle incoming WebSocket messages."""
    msg_type = message.get("t")
    
    if msg_type == "update":
        # Progress update
        progress = message.get("p", 0)
        wpm = message.get("w", 0)
        accuracy = message.get("a", 100)
        
        # Update player state
        await manager.update_player_progress(
            room_id, user_id, progress, wpm, accuracy
        )
        
        # Broadcast to other players
        await manager.broadcast_player_update(room_id, user_id, exclude_sender=True)
        
        # Check if player finished
        if progress >= 100:
            players = manager.get_room_players(room_id)
            player = next((p for p in players if p.user_id == user_id), None)
            if player and player.is_finished:
                await manager.broadcast(
                    room_id,
                    {
                        "t": "finished",
                        "u": user_id,
                        "pos": player.position,
                        "w": round(wpm),
                        "a": round(accuracy, 1)
                    }
                )
                
                # Check if race is complete (all finished)
                finished_count = sum(1 for p in players if p.is_finished)
                if finished_count == len(players):
                    # Sort by finish time for final rankings
                    rankings = sorted(
                        players,
                        key=lambda p: p.finish_time or float('inf')
                    )
                    await manager.broadcast(
                        room_id,
                        {
                            "t": "race_end",
                            "rankings": [
                                {
                                    "u": p.user_id,
                                    "name": p.username,
                                    "pos": i + 1,
                                    "w": round(p.wpm),
                                    "a": round(p.accuracy, 1)
                                }
                                for i, p in enumerate(rankings)
                            ]
                        }
                    )
    
    elif msg_type == "ready":
        # Player ready status
        is_ready = message.get("ready", True)
        await manager.broadcast(
            room_id,
            {
                "t": "ready",
                "u": user_id,
                "ready": is_ready
            },
            exclude_user=user_id
        )
    
    elif msg_type == "start":
        # Host starting the race - trigger countdown
        await manager.broadcast(
            room_id,
            {"t": "countdown", "value": 3}
        )
        
        # Could implement actual countdown here with asyncio.sleep
        # For now, client handles countdown timing
    
    elif msg_type == "chat":
        # Chat message
        msg_text = message.get("msg", "")[:200]  # Limit to 200 chars
        if msg_text:
            players = manager.get_room_players(room_id)
            player = next((p for p in players if p.user_id == user_id), None)
            username = player.username if player else "Unknown"
            
            await manager.broadcast(
                room_id,
                {
                    "t": "chat",
                    "u": user_id,
                    "name": username,
                    "msg": msg_text,
                    "ts": datetime.utcnow().isoformat()
                }
            )
    
    elif msg_type == "ping":
        # Heartbeat
        await manager.send_to_user(
            room_id,
            user_id,
            {"t": "pong", "ts": datetime.utcnow().timestamp()}
        )


# REST endpoints for room management
@router.get("/rooms/{room_id}/players")
async def get_room_players(room_id: str):
    """Get current players in a room."""
    players = manager.get_room_players(room_id)
    return {
        "room_id": room_id,
        "player_count": len(players),
        "players": [
            {
                "user_id": p.user_id,
                "username": p.username,
                "progress": p.progress,
                "wpm": p.wpm,
                "is_finished": p.is_finished,
                "position": p.position
            }
            for p in players
        ]
    }


@router.get("/rooms/{room_id}/status")
async def get_room_status(room_id: str):
    """Get room status and player count."""
    is_active = manager.is_room_active(room_id)
    player_count = manager.get_player_count(room_id)
    
    return {
        "room_id": room_id,
        "is_active": is_active,
        "player_count": player_count
    }
