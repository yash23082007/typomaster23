import { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Copy, Play, Crown, ArrowLeft } from 'lucide-react';
import { useSocket } from '@/hooks/useSocket';
import { useMultiplayerStore } from '@/store/useMultiplayerStore';
import { useUserStore } from '@/store/useUserStore';
import { useTypingEngine } from '@/hooks/useTypingEngine';
import { TypingDisplay, Countdown } from '@/components/game';
import toast from 'react-hot-toast';

export default function MultiplayerRoom() {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUserStore();
  const {
    currentRoom,
    players,
    roomStatus,
    raceText,
    countdownValue,
    setCurrentRoom,
    setPlayers,
    setRoomStatus,
    setRaceText,
    updatePlayerProgress,
    leaveRoom,
  } = useMultiplayerStore();

  const { connect, isConnected, joinRoom, setReady, startRace, sendProgress, finishRace } = useSocket();
  const [isReady, setIsReadyState] = useState(false);

  // Get room data from navigation state or use defaults
  const roomState = location.state as { roomName?: string; maxPlayers?: number; isPrivate?: boolean } | null;

  // Mock room data for demo
  useEffect(() => {
    if (!currentRoom) {
      const roomName = roomState?.roomName || 'Demo Race Room';
      const maxPlayers = roomState?.maxPlayers || 4;
      const isPrivate = roomState?.isPrivate || false;
      const inviteCode = roomId?.slice(0, 6).toUpperCase() || 'ABC123';
      
      setCurrentRoom({
        id: roomId || 'demo',
        name: roomName,
        hostId: 'current',
        players: [
          { id: 'current', username: user?.username || 'You', progress: 0, wpm: 0, accuracy: 100, isFinished: false },
        ],
        maxPlayers: maxPlayers,
        status: 'waiting',
        text: 'The quick brown fox jumps over the lazy dog. Practice makes perfect when typing fast.',
        isPrivate: isPrivate,
        inviteCode: inviteCode,
        createdAt: new Date().toISOString(),
      });
      setPlayers([
        { id: 'current', username: user?.username || 'You', progress: 0, wpm: 0, accuracy: 100, isFinished: false },
      ]);
      setRaceText('The quick brown fox jumps over the lazy dog. Practice makes perfect when typing fast.');
      setRoomStatus('in-lobby');
    }
  }, [roomId, currentRoom, setCurrentRoom, setPlayers, setRaceText, setRoomStatus, user, roomState]);

  // Typing engine for racing
  const { state, start, handleKeyDown, isRunning, isFinished, isCountdown } = useTypingEngine({
    text: raceText || '',
    onComplete: (stats) => {
      finishRace(stats.wpm, stats.accuracy);
      toast.success(`Finished! ${stats.wpm} WPM`);
    },
    onKeystroke: (keystroke) => {
      if (keystroke.isCorrect && raceText) {
        const progress = ((state.currentPosition + 1) / raceText.length) * 100;
        sendProgress(progress, state.wpm, state.accuracy);
        updatePlayerProgress('current', progress, state.wpm, state.accuracy);
      }
    },
  });

  // Keyboard listener
  useEffect(() => {
    if (isRunning) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [isRunning, handleKeyDown]);

  const handleReady = () => {
    setIsReadyState(!isReady);
    setReady(!isReady);
  };

  const handleStartRace = () => {
    setRoomStatus('countdown');
    setTimeout(() => {
      setRoomStatus('racing');
      start();
    }, 3000);
  };

  const copyInviteCode = () => {
    if (currentRoom?.inviteCode) {
      navigator.clipboard.writeText(currentRoom.inviteCode);
      toast.success('Invite code copied!');
    }
  };

  const handleLeave = () => {
    leaveRoom();
    navigate('/multiplayer');
  };

  const isHost = currentRoom?.hostId === 'current' || currentRoom?.hostId === user?.id;
  const allReady = players.length >= 2; // Simplified for demo

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={handleLeave} className="btn-ghost">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold">{currentRoom?.name || 'Race Room'}</h1>
            <p className="text-dark-400 text-sm">
              {players.length}/{currentRoom?.maxPlayers || 4} players
            </p>
          </div>
        </div>

        {currentRoom?.inviteCode && (
          <button
            onClick={copyInviteCode}
            className="btn-secondary flex items-center gap-2"
          >
            <Copy className="w-4 h-4" />
            {currentRoom.inviteCode}
          </button>
        )}
      </div>

      {/* Players */}
      <div className="card p-6">
        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5" />
          Players
        </h2>

        <div className="space-y-4">
          {players.map((player, index) => (
            <div key={player.id} className="flex items-center gap-4">
              {/* Avatar */}
              <div className="relative">
                <div className="w-12 h-12 rounded-full bg-dark-600 flex items-center justify-center text-lg font-bold">
                  {player.username[0].toUpperCase()}
                </div>
                {currentRoom?.hostId === player.id && (
                  <Crown className="w-4 h-4 text-yellow-400 absolute -top-1 -right-1" />
                )}
              </div>

              {/* Info */}
              <div className="flex-1">
                <p className="font-medium">{player.username}</p>
                <div className="flex items-center gap-4 text-sm text-dark-400">
                  <span>{player.wpm} WPM</span>
                  <span>{player.accuracy}% ACC</span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="w-48">
                <div className="race-track">
                  <motion.div
                    className="race-progress"
                    style={{ width: `${player.progress}%` }}
                    animate={{ width: `${player.progress}%` }}
                  />
                </div>
                <p className="text-xs text-dark-500 mt-1 text-right">
                  {Math.round(player.progress)}%
                </p>
              </div>

              {/* Finish position */}
              {player.isFinished && player.position && (
                <div className={`px-3 py-1 rounded font-bold ${
                  player.position === 1 ? 'bg-yellow-500/20 text-yellow-400' :
                  player.position === 2 ? 'bg-gray-400/20 text-gray-300' :
                  player.position === 3 ? 'bg-orange-600/20 text-orange-400' :
                  'bg-dark-700 text-dark-400'
                }`}>
                  #{player.position}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Typing Area (shown during race) */}
      {(roomStatus === 'racing' || roomStatus === 'countdown') && raceText && (
        <div className="relative">
          <TypingDisplay
            text={raceText}
            currentPosition={state.currentPosition}
            input={state.input}
            status={state.status}
          />
        </div>
      )}

      {/* Controls */}
      {roomStatus === 'in-lobby' && (
        <div className="flex items-center justify-center gap-4">
          <button
            onClick={handleReady}
            className={`btn ${isReady ? 'bg-green-600 hover:bg-green-700' : 'btn-secondary'} px-8 py-3`}
          >
            {isReady ? 'Ready!' : 'Ready Up'}
          </button>

          {isHost && (
            <button
              onClick={handleStartRace}
              disabled={!allReady}
              className="btn-primary flex items-center gap-2 px-8 py-3"
            >
              <Play className="w-5 h-5" />
              Start Race
            </button>
          )}
        </div>
      )}

      {/* Countdown */}
      {roomStatus === 'countdown' && <Countdown value={countdownValue || 3} />}

      {/* Results */}
      {roomStatus === 'finished' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 text-center"
        >
          <h2 className="text-3xl font-bold mb-6">🏁 Race Complete!</h2>
          <div className="space-y-4">
            {players
              .filter((p) => p.isFinished)
              .sort((a, b) => (a.position || 99) - (b.position || 99))
              .map((player) => (
                <div
                  key={player.id}
                  className={`flex items-center justify-between p-4 rounded-lg ${
                    player.position === 1 ? 'bg-yellow-500/10 border border-yellow-500/30' : 'bg-dark-700'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">
                      {player.position === 1 ? '🥇' : player.position === 2 ? '🥈' : player.position === 3 ? '🥉' : `#${player.position}`}
                    </span>
                    <span className="font-semibold">{player.username}</span>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <span>{player.wpm} WPM</span>
                    <span>{player.accuracy}% ACC</span>
                  </div>
                </div>
              ))}
          </div>

          <button onClick={handleLeave} className="btn-primary mt-8">
            Back to Lobby
          </button>
        </motion.div>
      )}
    </div>
  );
}
