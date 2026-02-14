import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, SkipForward, SkipBack } from 'lucide-react';
import { useReplay } from '@/hooks/useReplay';
import { TypingDisplay } from '@/components/game';
import { apiClient } from '@/api/apiClient';
import type { SessionReplay as SessionReplayType } from '@/types';

export default function Replay() {
  const { sessionId } = useParams();
  const [replayData, setReplayData] = useState<SessionReplayType | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);

  // Fetch session replay data
  useEffect(() => {
    const fetchReplay = async () => {
      if (!sessionId) return;

      setIsLoading(true);
      try {
        const response = await apiClient.getSessionReplay(sessionId);
        if (response.success && response.data) {
          setReplayData(response.data.replay);
        }
      } catch (error) {
        // Mock replay data for demo
        setReplayData({
          sessionId: sessionId,
          text: 'The quick brown fox jumps over the lazy dog. This is a sample replay session to demonstrate the replay feature.',
          frames: Array.from({ length: 100 }, (_, i) => ({
            timestamp: i * 150,
            position: i,
            key: 'The quick brown fox jumps over the lazy dog.'[i % 44] || ' ',
            isCorrect: Math.random() > 0.1,
            wpm: 45 + Math.floor(Math.random() * 20),
            accuracy: 90 + Math.floor(Math.random() * 10),
          })),
          duration: 15000,
          finalStats: {
            wpm: 58,
            accuracy: 94,
            consistency: 86,
          },
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchReplay();
  }, [sessionId]);

  if (isLoading || !replayData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-dark-400">Loading replay...</p>
      </div>
    );
  }

  return <ReplayPlayer replay={replayData} speed={playbackSpeed} onSpeedChange={setPlaybackSpeed} />;
}

interface ReplayPlayerProps {
  replay: SessionReplayType;
  speed: number;
  onSpeedChange: (speed: number) => void;
}

function ReplayPlayer({ replay, speed, onSpeedChange }: ReplayPlayerProps) {
  const {
    isPlaying,
    currentTime,
    currentFrame,
    progress,
    duration,
    play,
    pause,
    togglePlay,
    seekTo,
    skip,
    reset,
    text,
    finalStats,
  } = useReplay({ replay, playbackSpeed: speed });

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Generate input from frames up to current position
  const input = replay.frames
    .filter((f) => f.timestamp <= currentTime && f.isCorrect)
    .map((f) => f.key)
    .join('');

  const currentPosition = currentFrame?.position || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Session Replay</h1>
        <div className="flex items-center gap-4 text-sm text-dark-400">
          <span>Final: {finalStats.wpm} WPM</span>
          <span>{finalStats.accuracy}% accuracy</span>
        </div>
      </div>

      {/* Live Stats during replay */}
      {currentFrame && (
        <div className="grid grid-cols-3 gap-4">
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-emerald-400">{currentFrame.wpm}</p>
            <p className="text-xs text-dark-400 uppercase">WPM</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-blue-400">{currentFrame.accuracy}%</p>
            <p className="text-xs text-dark-400 uppercase">Accuracy</p>
          </div>
          <div className="card p-4 text-center">
            <p className="text-2xl font-bold text-purple-400">{formatTime(currentTime)}</p>
            <p className="text-xs text-dark-400 uppercase">Time</p>
          </div>
        </div>
      )}

      {/* Typing Display */}
      <TypingDisplay
        text={text}
        currentPosition={currentPosition}
        input={input}
        status="running"
      />

      {/* Timeline */}
      <div className="card p-4">
        <div className="flex items-center gap-4">
          {/* Time */}
          <span className="text-sm text-dark-400 w-12">
            {formatTime(currentTime)}
          </span>

          {/* Progress bar */}
          <div
            className="flex-1 h-2 bg-dark-700 rounded-full cursor-pointer"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const percent = x / rect.width;
              seekTo(percent * duration);
            }}
          >
            <motion.div
              className="h-full bg-accent-primary rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Duration */}
          <span className="text-sm text-dark-400 w-12 text-right">
            {formatTime(duration)}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 mt-4">
          {/* Skip back */}
          <button onClick={() => skip(-5)} className="btn-ghost p-2">
            <SkipBack className="w-5 h-5" />
          </button>

          {/* Play/Pause */}
          <button
            onClick={togglePlay}
            className="btn-primary p-4 rounded-full"
          >
            {isPlaying ? (
              <Pause className="w-6 h-6" />
            ) : (
              <Play className="w-6 h-6" />
            )}
          </button>

          {/* Skip forward */}
          <button onClick={() => skip(5)} className="btn-ghost p-2">
            <SkipForward className="w-5 h-5" />
          </button>

          {/* Reset */}
          <button onClick={reset} className="btn-ghost p-2">
            <RotateCcw className="w-5 h-5" />
          </button>

          {/* Playback speed */}
          <select
            value={speed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="input w-20 text-sm"
          >
            <option value={0.5}>0.5x</option>
            <option value={1}>1x</option>
            <option value={1.5}>1.5x</option>
            <option value={2}>2x</option>
          </select>
        </div>
      </div>

      {/* Keystroke timeline visualization */}
      <div className="card p-4">
        <h3 className="text-sm font-medium text-dark-400 mb-3">Keystroke Timeline</h3>
        <div className="flex gap-0.5 flex-wrap">
          {replay.frames.slice(0, 100).map((frame, i) => (
            <div
              key={i}
              className={`w-2 h-4 rounded-sm ${
                frame.isCorrect ? 'bg-green-500' : 'bg-red-500'
              } ${frame.timestamp <= currentTime ? 'opacity-100' : 'opacity-30'}`}
              title={`${frame.key} - ${frame.isCorrect ? 'correct' : 'error'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
