import { useState, useCallback, useRef, useEffect } from 'react';
import type { Keystroke, GameStatus, GameState } from '@/types';

interface UseTypingEngineOptions {
  text: string;
  onComplete?: (stats: { wpm: number; accuracy: number; consistency: number }) => void;
  onKeystroke?: (keystroke: Keystroke) => void;
}

interface TypingEngineState extends GameState {
  input: string;
}

export function useTypingEngine({ text, onComplete, onKeystroke }: UseTypingEngineOptions) {
  const [state, setState] = useState<TypingEngineState>({
    status: 'idle',
    text,
    currentPosition: 0,
    keystrokes: [],
    startTime: null,
    endTime: null,
    errors: 0,
    correctChars: 0,
    wpm: 0,
    accuracy: 100,
    consistency: 100,
    input: '',
  });

  const lastKeystrokeTime = useRef<number>(0);
  const flightTimes = useRef<number[]>([]);

  // Calculate WPM
  const calculateWpm = useCallback((correctChars: number, elapsedMs: number): number => {
    if (elapsedMs === 0) return 0;
    const minutes = elapsedMs / 60000;
    const words = correctChars / 5; // Standard: 5 chars = 1 word
    return Math.round(words / minutes);
  }, []);

  // Calculate consistency (lower std dev = higher consistency)
  const calculateConsistency = useCallback((times: number[]): number => {
    if (times.length < 2) return 100;
    
    const avg = times.reduce((a, b) => a + b, 0) / times.length;
    const squareDiffs = times.map((t) => Math.pow(t - avg, 2));
    const avgSquareDiff = squareDiffs.reduce((a, b) => a + b, 0) / squareDiffs.length;
    const stdDev = Math.sqrt(avgSquareDiff);
    
    // Convert to 0-100 scale (lower std dev = higher score)
    // 150ms std dev = 0%, 0ms = 100%
    const consistency = Math.max(0, Math.min(100, 100 - (stdDev / 1.5)));
    return Math.round(consistency);
  }, []);

  // Start the game
  const start = useCallback(() => {
    setState((prev) => ({
      ...prev,
      status: 'countdown',
      startTime: null,
      endTime: null,
      currentPosition: 0,
      keystrokes: [],
      errors: 0,
      correctChars: 0,
      wpm: 0,
      accuracy: 100,
      consistency: 100,
      input: '',
    }));
    lastKeystrokeTime.current = 0;
    flightTimes.current = [];

    // 3-2-1 countdown
    setTimeout(() => {
      setState((prev) => ({
        ...prev,
        status: 'running',
        startTime: Date.now(),
      }));
    }, 3000);
  }, []);

  // Reset the game
  const reset = useCallback(() => {
    setState({
      status: 'idle',
      text,
      currentPosition: 0,
      keystrokes: [],
      startTime: null,
      endTime: null,
      errors: 0,
      correctChars: 0,
      wpm: 0,
      accuracy: 100,
      consistency: 100,
      input: '',
    });
    lastKeystrokeTime.current = 0;
    flightTimes.current = [];
  }, [text]);

  // Handle keypress
  const handleKeyPress = useCallback(
    (key: string) => {
      if (state.status !== 'running') return;

      const now = Date.now();
      const position = state.currentPosition;
      const expected = state.text[position];
      const isCorrect = key === expected;

      // Calculate flight time
      const flightTime = lastKeystrokeTime.current ? now - lastKeystrokeTime.current : 0;
      lastKeystrokeTime.current = now;

      if (flightTime > 0 && flightTime < 2000) {
        flightTimes.current.push(flightTime);
      }

      const keystroke: Keystroke = {
        key,
        timestamp: now,
        isCorrect,
        expected,
        position,
        flightTime,
      };

      onKeystroke?.(keystroke);

      setState((prev) => {
        const newKeystrokes = [...prev.keystrokes, keystroke];
        const newErrors = prev.errors + (isCorrect ? 0 : 1);
        const newCorrectChars = prev.correctChars + (isCorrect ? 1 : 0);
        const newPosition = isCorrect ? prev.currentPosition + 1 : prev.currentPosition;
        const newInput = isCorrect ? prev.input + key : prev.input;

        const elapsed = now - (prev.startTime || now);
        const newWpm = calculateWpm(newCorrectChars, elapsed);
        const totalAttempts = newCorrectChars + newErrors;
        const newAccuracy = totalAttempts > 0 ? Math.round((newCorrectChars / totalAttempts) * 100) : 100;
        const newConsistency = calculateConsistency(flightTimes.current);

        // Check if completed
        const isFinished = newPosition >= prev.text.length;
        const newStatus: GameStatus = isFinished ? 'finished' : prev.status;
        const newEndTime = isFinished ? now : prev.endTime;

        if (isFinished) {
          onComplete?.({
            wpm: newWpm,
            accuracy: newAccuracy,
            consistency: newConsistency,
          });
        }

        return {
          ...prev,
          keystrokes: newKeystrokes,
          errors: newErrors,
          correctChars: newCorrectChars,
          currentPosition: newPosition,
          input: newInput,
          wpm: newWpm,
          accuracy: newAccuracy,
          consistency: newConsistency,
          status: newStatus,
          endTime: newEndTime,
        };
      });
    },
    [state.status, state.currentPosition, state.text, calculateWpm, calculateConsistency, onComplete, onKeystroke]
  );

  // Handle backspace
  const handleBackspace = useCallback(() => {
    if (state.status !== 'running' || state.currentPosition === 0) return;

    setState((prev) => ({
      ...prev,
      currentPosition: prev.currentPosition - 1,
      input: prev.input.slice(0, -1),
    }));
  }, [state.status, state.currentPosition]);

  // Keyboard event handler
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (state.status !== 'running') return;

      // Prevent default for all keys during typing
      event.preventDefault();

      if (event.key === 'Backspace') {
        handleBackspace();
      } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey) {
        handleKeyPress(event.key);
      }
    },
    [state.status, handleKeyPress, handleBackspace]
  );

  // Update text when prop changes
  useEffect(() => {
    if (text !== state.text && state.status === 'idle') {
      setState((prev) => ({
        ...prev,
        text,
      }));
    }
  }, [text, state.text, state.status]);

  return {
    state,
    start,
    reset,
    handleKeyDown,
    handleKeyPress,
    handleBackspace,
    isRunning: state.status === 'running',
    isFinished: state.status === 'finished',
    isIdle: state.status === 'idle',
    isCountdown: state.status === 'countdown',
  };
}

export default useTypingEngine;
