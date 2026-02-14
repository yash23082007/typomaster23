import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Plus, Lock, Unlock, RefreshCw } from 'lucide-react';
import { useMultiplayerStore } from '@/store/useMultiplayerStore';
import { useUserStore } from '@/store/useUserStore';
import { apiClient } from '@/api/apiClient';
import type { Room } from '@/types';
import toast from 'react-hot-toast';

export default function Multiplayer() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useUserStore();
  const { publicRooms, setPublicRooms, isLoadingRooms, setLoadingRooms } = useMultiplayerStore();
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [newRoom, setNewRoom] = useState({
    name: '',
    maxPlayers: 4,
    isPrivate: false,
  });

  // Fetch public rooms
  const fetchRooms = async () => {
    setLoadingRooms(true);
    try {
      const response = await apiClient.getRooms();
      if (response.success && response.data) {
        setPublicRooms(response.data);
      }
    } catch (error) {
      // Mock data for demo
      setPublicRooms([
        {
          id: '1',
          name: 'Casual Typing',
          hostId: 'user1',
          players: [
            { id: 'user1', username: 'SpeedTyper', progress: 0, wpm: 0, accuracy: 100, isFinished: false },
            { id: 'user2', username: 'KeyMaster', progress: 0, wpm: 0, accuracy: 100, isFinished: false },
          ],
          maxPlayers: 4,
          status: 'waiting',
          text: '',
          isPrivate: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Pro Race',
          hostId: 'user3',
          players: [
            { id: 'user3', username: 'TypeNinja', progress: 0, wpm: 0, accuracy: 100, isFinished: false },
          ],
          maxPlayers: 6,
          status: 'waiting',
          text: '',
          isPrivate: false,
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoadingRooms(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  // Create room
  const handleCreateRoom = async () => {
    if (!newRoom.name.trim()) {
      toast.error('Please enter a room name');
      return;
    }

    try {
      const response = await apiClient.createRoom(newRoom.name, newRoom.maxPlayers, newRoom.isPrivate);
      if (response.success && response.data) {
        toast.success('Room created!');
        navigate(`/lobby/${response.data.id}`);
        setShowCreateModal(false);
        return;
      }
    } catch (error) {
      // Continue to local room creation
    }
    
    // Create local room when backend is unavailable
    const roomId = `room-${Date.now()}`;
    toast.success('Room created!');
    setShowCreateModal(false);
    navigate(`/lobby/${roomId}`, { 
      state: { 
        roomName: newRoom.name, 
        maxPlayers: newRoom.maxPlayers, 
        isPrivate: newRoom.isPrivate 
      } 
    });
  };

  // Join by code
  const handleJoinByCode = async () => {
    if (!joinCode.trim()) {
      toast.error('Please enter a room code');
      return;
    }

    try {
      const response = await apiClient.joinRoomByCode(joinCode);
      if (response.success && response.data) {
        navigate(`/lobby/${response.data.id}`);
        return;
      }
    } catch (error) {
      // Continue to local join
    }
    
    // For demo, navigate to the room with the code
    navigate(`/lobby/${joinCode.toLowerCase()}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-400" />
            Multiplayer Racing
          </h1>
          <p className="text-dark-400 mt-2">
            Compete with others in real-time typing races
          </p>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={fetchRooms}
            disabled={isLoadingRooms}
            className="btn-ghost"
          >
            <RefreshCw className={`w-5 h-5 ${isLoadingRooms ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Create Room
          </button>
        </div>
      </div>

      {/* Join by Code */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Join Private Room</h2>
        <div className="flex gap-4">
          <input
            type="text"
            placeholder="Enter room code..."
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            className="input flex-1 font-mono tracking-wider"
            maxLength={6}
          />
          <button onClick={handleJoinByCode} className="btn-secondary">
            Join
          </button>
        </div>
      </div>

      {/* Public Rooms */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Public Rooms</h2>
        
        {isLoadingRooms ? (
          <div className="text-center py-12 text-dark-400">
            Loading rooms...
          </div>
        ) : publicRooms.length === 0 ? (
          <div className="text-center py-12 text-dark-400">
            No public rooms available. Create one!
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {publicRooms.map((room) => (
              <motion.div
                key={room.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="card-hover cursor-pointer"
                onClick={() => navigate(`/lobby/${room.id}`)}
              >
                <div className="flex items-start justify-between mb-3">
                  <h3 className="font-semibold">{room.name}</h3>
                  {room.isPrivate ? (
                    <Lock className="w-4 h-4 text-dark-500" />
                  ) : (
                    <Unlock className="w-4 h-4 text-green-500" />
                  )}
                </div>

                <div className="flex items-center gap-4 text-sm text-dark-400">
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {room.players.length}/{room.maxPlayers}
                  </span>
                  <span className={`px-2 py-1 rounded text-xs ${
                    room.status === 'waiting' 
                      ? 'bg-green-900/30 text-green-400' 
                      : room.status === 'racing'
                      ? 'bg-yellow-900/30 text-yellow-400'
                      : 'bg-dark-700 text-dark-400'
                  }`}>
                    {room.status}
                  </span>
                </div>

                <div className="mt-3 flex -space-x-2">
                  {room.players.slice(0, 5).map((player, i) => (
                    <div
                      key={player.id}
                      className="w-8 h-8 rounded-full bg-dark-600 border-2 border-dark-800 flex items-center justify-center text-xs font-medium"
                      title={player.username}
                    >
                      {player.username[0].toUpperCase()}
                    </div>
                  ))}
                  {room.players.length > 5 && (
                    <div className="w-8 h-8 rounded-full bg-dark-600 border-2 border-dark-800 flex items-center justify-center text-xs">
                      +{room.players.length - 5}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Create Room Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-900/80 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card p-8 w-full max-w-md"
          >
            <h2 className="text-xl font-bold mb-6">Create Room</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm text-dark-400 mb-2">
                  Room Name
                </label>
                <input
                  type="text"
                  value={newRoom.name}
                  onChange={(e) => setNewRoom({ ...newRoom, name: e.target.value })}
                  placeholder="My Typing Room"
                  className="input"
                />
              </div>

              <div>
                <label className="block text-sm text-dark-400 mb-2">
                  Max Players
                </label>
                <select
                  value={newRoom.maxPlayers}
                  onChange={(e) => setNewRoom({ ...newRoom, maxPlayers: Number(e.target.value) })}
                  className="input"
                >
                  <option value={2}>2 players</option>
                  <option value={4}>4 players</option>
                  <option value={6}>6 players</option>
                  <option value={8}>8 players</option>
                </select>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={newRoom.isPrivate}
                  onChange={(e) => setNewRoom({ ...newRoom, isPrivate: e.target.checked })}
                  className="w-4 h-4 rounded border-dark-600"
                />
                <label htmlFor="isPrivate" className="text-sm">
                  Private room (invite only)
                </label>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-ghost flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateRoom}
                className="btn-primary flex-1"
              >
                Create
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
