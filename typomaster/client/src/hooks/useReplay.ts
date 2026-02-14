import { useState, useCallback, useEffect, useRef } from 'react';
import type { SessionReplay, ReplayFrame } from '@/types';

interface UseReplayOptions {
  replay: SessionReplay;
  playbackSpeed?: number;
  autoPlay?: boolean;
}

export function useReplay({ replay, playbackSpeed = 1, autoPlay = false }: UseReplayOptions) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentTime, setCurrentTime] = useState(0);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  
  const animationRef = useRef<number>();
  const lastUpdateRef = useRef<number>(0);

  const duration = replay.duration;
  const frames = replay.frames;

  // Find the frame at a given time
  const getFrameAtTime = useCallback(
    (time: number): ReplayFrame | null => {
      for (let i = frames.length - 1; i >= 0; i--) {
        if (frames[i].timestamp <= time) {
          return frames[i];
        }
      }
      return frames[0] || null;
    },
    [frames]
  );

  // Get current frame
  const currentFrame = frames[currentFrameIndex] || null;

  // Play/pause toggle
  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const play = useCallback(() => setIsPlaying(true), []);
  const pause = useCallback(() => setIsPlaying(false), []);

  // Seek to specific time
  const seekTo = useCallback(
    (time: number) => {
      const clampedTime = Math.max(0, Math.min(time, duration));
      setCurrentTime(clampedTime);

      // Find corresponding frame
      for (let i = frames.length - 1; i >= 0; i--) {
        if (frames[i].timestamp <= clampedTime) {
          setCurrentFrameIndex(i);
          break;
        }
      }
    },
    [duration, frames]
  );

  // Skip forward/backward
  const skip = useCallback(
    (seconds: number) => {
      seekTo(currentTime + seconds * 1000);
    },
    [currentTime, seekTo]
  );

  // Reset to beginning
  const reset = useCallback(() => {
    setCurrentTime(0);
    setCurrentFrameIndex(0);
    setIsPlaying(false);
  }, []);

  // Animation loop
  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const animate = (timestamp: number) => {
      if (!lastUpdateRef.current) {
        lastUpdateRef.current = timestamp;
      }

      const delta = (timestamp - lastUpdateRef.current) * playbackSpeed;
      lastUpdateRef.current = timestamp;

      setCurrentTime((prev) => {
        const newTime = prev + delta;
        
        // Check if we've reached the end
        if (newTime >= duration) {
          setIsPlaying(false);
          return duration;
        }

        // Update frame index
        for (let i = currentFrameIndex; i < frames.length; i++) {
          if (frames[i].timestamp > newTime) {
            setCurrentFrameIndex(Math.max(0, i - 1));
            break;
          }
          if (i === frames.length - 1) {
            setCurrentFrameIndex(i);
          }
        }

        return newTime;
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      lastUpdateRef.current = 0;
    };
  }, [isPlaying, playbackSpeed, duration, frames, currentFrameIndex]);

  // Progress percentage
  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return {
    isPlaying,
    currentTime,
    currentFrame,
    currentFrameIndex,
    progress,
    duration,
    totalFrames: frames.length,
    play,
    pause,
    togglePlay,
    seekTo,
    skip,
    reset,
    text: replay.text,
    finalStats: replay.finalStats,
  };
}

export default useReplay;
