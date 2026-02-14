"""
Socket.IO event handlers for real-time multiplayer functionality.
"""
from datetime import datetime
from typing import Dict, Optional
import socketio

# Create Socket.IO server with CORS settings
sio = socketio.AsyncServer(
    async_mode='asgi',
    cors_allowed_origins=['http://localhost:5173', 'http://localhost:3000']
)

# In-memory store for connected users and room states
connected_users: Dict[str, dict] = {}  # sid -> user_info
room_participants: Dict[str, set] = {}  # room_id -> set of sids
room_states: Dict[str, dict] = {}  # room_id -> room state

def register_socket_handlers(socket_server: socketio.AsyncServer = sio):
    """Register all Socket.IO event handlers."""
    
    @socket_server.event
    async def connect(sid, environ, auth):
        """Handle client connection."""
        print(f"Client connected: {sid}")
        # Auth data can contain JWT token for authentication
        connected_users[sid] = {
            "sid": sid,
            "user": auth.get("user") if auth else None,
            "connected_at": datetime.utcnow(),
            "room_id": None,
        }
    
    @socket_server.event
    async def disconnect(sid):
        """Handle client disconnection."""
        print(f"Client disconnected: {sid}")
        
        user_info = connected_users.get(sid)
        if user_info and user_info.get("room_id"):
            room_id = user_info["room_id"]
            
            # Remove from room participants
            if room_id in room_participants:
                room_participants[room_id].discard(sid)
                
                # Notify others in room
                if user_info.get("user"):
                    await sio.emit(
                        "player_left",
                        {"user_id": user_info["user"].get("id")},
                        room=room_id
                    )
        
        # Clean up
        if sid in connected_users:
            del connected_users[sid]
    
    @sio.event
    async def join_room(sid, data):
        """Handle player joining a room."""
        room_id = data.get("room_id")
        user = data.get("user")
        
        if not room_id or not user:
            await sio.emit("error", {"message": "Invalid data"}, to=sid)
            return
        
        # Join the socket.io room
        sio.enter_room(sid, room_id)
        
        # Update tracking
        if room_id not in room_participants:
            room_participants[room_id] = set()
        room_participants[room_id].add(sid)
        
        connected_users[sid]["room_id"] = room_id
        connected_users[sid]["user"] = user
        
        # Initialize room state if needed
        if room_id not in room_states:
            room_states[room_id] = {
                "status": "waiting",
                "players": {},
                "countdown": None,
            }
        
        # Add player to room state
        room_states[room_id]["players"][user["id"]] = {
            "id": user["id"],
            "username": user.get("username", "Anonymous"),
            "avatar": user.get("avatar"),
            "progress": 0,
            "wpm": 0,
            "accuracy": 100,
            "is_finished": False,
            "finish_time": None,
            "position": None,
        }
        
        # Notify room about new player
        await sio.emit(
            "player_joined",
            {
                "user": user,
                "players": list(room_states[room_id]["players"].values()),
            },
            room=room_id
        )
    
    @sio.event
    async def leave_room(sid, data):
        """Handle player leaving a room."""
        room_id = data.get("room_id")
        user_id = data.get("user_id")
        
        if room_id:
            sio.leave_room(sid, room_id)
            
            if room_id in room_participants:
                room_participants[room_id].discard(sid)
            
            if room_id in room_states and user_id:
                if user_id in room_states[room_id]["players"]:
                    del room_states[room_id]["players"][user_id]
                
                # Notify room
                await sio.emit(
                    "player_left",
                    {
                        "user_id": user_id,
                        "players": list(room_states[room_id]["players"].values()),
                    },
                    room=room_id
                )
        
        if sid in connected_users:
            connected_users[sid]["room_id"] = None
    
    @sio.event
    async def start_countdown(sid, data):
        """Start the race countdown (host only)."""
        room_id = data.get("room_id")
        
        if room_id not in room_states:
            await sio.emit("error", {"message": "Room not found"}, to=sid)
            return
        
        room_states[room_id]["status"] = "countdown"
        room_states[room_id]["countdown"] = 5
        
        # Emit countdown to all in room
        await sio.emit(
            "countdown_started",
            {"countdown": 5},
            room=room_id
        )
    
    @sio.event
    async def countdown_tick(sid, data):
        """Handle countdown tick (synchronized by host)."""
        room_id = data.get("room_id")
        count = data.get("count", 0)
        
        if room_id in room_states:
            room_states[room_id]["countdown"] = count
            
            if count <= 0:
                room_states[room_id]["status"] = "racing"
                room_states[room_id]["start_time"] = datetime.utcnow()
                await sio.emit(
                    "race_started",
                    {"start_time": datetime.utcnow().isoformat()},
                    room=room_id
                )
            else:
                await sio.emit(
                    "countdown_tick",
                    {"count": count},
                    room=room_id
                )
    
    @sio.event
    async def progress_update(sid, data):
        """Handle player progress updates during race."""
        room_id = data.get("room_id")
        user_id = data.get("user_id")
        progress = data.get("progress", 0)
        wpm = data.get("wpm", 0)
        accuracy = data.get("accuracy", 100)
        
        if not room_id or not user_id:
            return
        
        if room_id in room_states:
            if user_id in room_states[room_id]["players"]:
                room_states[room_id]["players"][user_id].update({
                    "progress": progress,
                    "wpm": wpm,
                    "accuracy": accuracy,
                })
                
                # Broadcast to room
                await sio.emit(
                    "player_progress",
                    {
                        "user_id": user_id,
                        "progress": progress,
                        "wpm": wpm,
                        "accuracy": accuracy,
                    },
                    room=room_id
                )
    
    @sio.event
    async def player_finished(sid, data):
        """Handle player finishing the race."""
        room_id = data.get("room_id")
        user_id = data.get("user_id")
        wpm = data.get("wpm", 0)
        accuracy = data.get("accuracy", 100)
        
        if not room_id or not user_id:
            return
        
        if room_id in room_states and user_id in room_states[room_id]["players"]:
            # Calculate position
            finished_count = sum(
                1 for p in room_states[room_id]["players"].values()
                if p.get("is_finished")
            )
            position = finished_count + 1
            
            # Update player state
            room_states[room_id]["players"][user_id].update({
                "progress": 100,
                "wpm": wpm,
                "accuracy": accuracy,
                "is_finished": True,
                "finish_time": datetime.utcnow().isoformat(),
                "position": position,
            })
            
            # Broadcast finish
            await sio.emit(
                "player_finished",
                {
                    "user_id": user_id,
                    "position": position,
                    "wpm": wpm,
                    "accuracy": accuracy,
                },
                room=room_id
            )
            
            # Check if all players finished
            all_finished = all(
                p.get("is_finished")
                for p in room_states[room_id]["players"].values()
            )
            
            if all_finished:
                room_states[room_id]["status"] = "finished"
                
                # Sort by position
                results = sorted(
                    room_states[room_id]["players"].values(),
                    key=lambda p: (not p.get("is_finished"), p.get("position", 999))
                )
                
                await sio.emit(
                    "race_finished",
                    {"results": results},
                    room=room_id
                )
    
    @sio.event
    async def chat_message(sid, data):
        """Handle chat messages in room."""
        room_id = data.get("room_id")
        user = data.get("user")
        message = data.get("message", "")
        
        if not room_id or not message:
            return
        
        # Broadcast to room
        await sio.emit(
            "chat_message",
            {
                "user": user,
                "message": message[:500],  # Limit message length
                "timestamp": datetime.utcnow().isoformat(),
            },
            room=room_id
        )
