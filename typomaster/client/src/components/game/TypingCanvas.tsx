import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

interface TypingCanvasProps {
  text: string;
  onStart?: () => void;
  onComplete?: (results: TestResults) => void;
  onProgress?: (wpm: number, accuracy: number, position: number) => void;
  isActive?: boolean;
  showInstructions?: boolean;
  className?: string;
}

interface TestResults {
  wpm: number;
  accuracy: number;
  consistency: number;
  time: number;
  errorKeys: string[];
}

interface CharState {
  char: string;
  status: 'pending' | 'correct' | 'incorrect' | 'fixed';
}

export const TypingCanvas = ({
  text,
  onStart,
  onComplete,
  onProgress,
  isActive = true,
  showInstructions = false,
  className,
}: TypingCanvasProps) => {
  // State
  const [charStates, setCharStates] = useState<CharState[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [isStarted, setIsStarted] = useState(false);
  const [errors, setErrors] = useState(0);
  const [errorKeys, setErrorKeys] = useState<Set<string>>(new Set());
  const [wpmHistory, setWpmHistory] = useState<number[]>([]);
  
  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Initialize char states from text
  useEffect(() => {
    setCharStates(text.split('').map(char => ({ char, status: 'pending' })));
    setCurrentIndex(0);
    setStartTime(null);
    setIsStarted(false);
    setErrors(0);
    setErrorKeys(new Set());
    setWpmHistory([]);
  }, [text]);

  // Auto-focus input
  useEffect(() => {
    if (isActive && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isActive]);

  // Calculate WPM
  const calculateWPM = useCallback(() => {
    if (!startTime) return 0;
    const timeElapsed = (Date.now() - startTime) / 1000 / 60; // minutes
    const wordsTyped = currentIndex / 5; // standard: 5 chars = 1 word
    return Math.round(wordsTyped / timeElapsed) || 0;
  }, [startTime, currentIndex]);

  // Calculate accuracy
  const calculateAccuracy = useCallback(() => {
    if (currentIndex === 0) return 100;
    return Math.round(((currentIndex - errors) / currentIndex) * 100);
  }, [currentIndex, errors]);

  // Calculate consistency (standard deviation of WPM samples)
  const calculateConsistency = useCallback(() => {
    if (wpmHistory.length < 2) return 100;
    const mean = wpmHistory.reduce((a, b) => a + b, 0) / wpmHistory.length;
    const variance = wpmHistory.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / wpmHistory.length;
    const stdDev = Math.sqrt(variance);
    // Convert to a 0-100 score (lower stdDev = higher consistency)
    return Math.max(0, Math.round(100 - (stdDev * 2)));
  }, [wpmHistory]);

  // Handle key press
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isActive) return;

    // Start timer on first keystroke
    if (!isStarted) {
      setStartTime(Date.now());
      setIsStarted(true);
      onStart?.();
    }

    // Handle backspace
    if (e.key === 'Backspace') {
      if (currentIndex > 0) {
        setCurrentIndex(prev => prev - 1);
        setCharStates(prev => {
          const next = [...prev];
          next[currentIndex - 1] = { ...next[currentIndex - 1], status: 'pending' };
          return next;
        });
      }
      return;
    }

    // Ignore non-printable keys
    if (e.key.length !== 1) return;

    const expectedChar = text[currentIndex];
    const isCorrect = e.key === expectedChar;

    // Update char state
    setCharStates(prev => {
      const next = [...prev];
      next[currentIndex] = {
        ...next[currentIndex],
        status: isCorrect ? 'correct' : 'incorrect',
      };
      return next;
    });

    // Track errors
    if (!isCorrect) {
      setErrors(prev => prev + 1);
      setErrorKeys(prev => new Set([...prev, expectedChar]));
    }

    // Move to next character
    const nextIndex = currentIndex + 1;
    setCurrentIndex(nextIndex);

    // Sample WPM for consistency calculation
    const currentWPM = calculateWPM();
    if (currentWPM > 0) {
      setWpmHistory(prev => [...prev.slice(-20), currentWPM]); // Keep last 20 samples
    }

    // Report progress
    onProgress?.(currentWPM, calculateAccuracy(), nextIndex);

    // Check completion
    if (nextIndex >= text.length) {
      const endTime = Date.now();
      const totalTime = Math.round((endTime - (startTime || endTime)) / 1000);
      const finalWPM = calculateWPM();
      const finalAccuracy = calculateAccuracy();
      const consistency = calculateConsistency();

      onComplete?.({
        wpm: finalWPM,
        accuracy: finalAccuracy,
        consistency,
        time: totalTime,
        errorKeys: Array.from(errorKeys),
      });
    }
  }, [
    isActive, isStarted, currentIndex, text, startTime, errors, errorKeys,
    calculateWPM, calculateAccuracy, calculateConsistency, onStart, onComplete, onProgress
  ]);

  // Current line detection for scrolling
  const currentLineRef = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    currentLineRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [currentIndex]);

  // Render characters with styling
  const renderedChars = useMemo(() => {
    return charStates.map((charState, index) => {
      const isCurrent = index === currentIndex;
      const isPast = index < currentIndex;
      
      return (
        <span
          key={index}
          ref={isCurrent ? currentLineRef : undefined}
          className={clsx(
            'relative inline-block transition-all duration-100',
            {
              // Pending (not typed yet)
              'text-dark-500': charState.status === 'pending' && !isCurrent,
              // Current position
              'text-white': isCurrent,
              // Correct - with glow effect
              'text-emerald-400': charState.status === 'correct',
              // Incorrect - with shake animation
              'text-red-400 bg-red-500/20 rounded animate-wiggle': charState.status === 'incorrect',
              // Fixed (was wrong, then corrected)
              'text-yellow-400': charState.status === 'fixed',
            }
          )}
          style={charState.status === 'correct' ? { textShadow: '0 0 8px rgba(52, 211, 153, 0.5)' } : undefined}
        >
          {/* Character */}
          {charState.char === ' ' ? '\u00A0' : charState.char}
          
          {/* Animated Caret with glow */}
          {isCurrent && isActive && (
            <motion.span
              className="absolute left-0 top-0 w-0.5 h-full bg-accent-primary rounded-full"
              style={{ boxShadow: '0 0 10px rgba(16, 163, 127, 0.8), 0 0 20px rgba(16, 163, 127, 0.4)' }}
              animate={{ opacity: [1, 0.3] }}
              transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
            />
          )}
        </span>
      );
    });
  }, [charStates, currentIndex, isActive]);

  // Live stats
  const currentWPM = calculateWPM();
  const currentAccuracy = calculateAccuracy();

  return (
    <div 
      ref={containerRef}
      className={clsx(
        'relative bg-dark-900/60 backdrop-blur-2xl rounded-2xl border border-dark-700/30 overflow-hidden cursor-text',
        'shadow-xl hover:shadow-2xl transition-shadow duration-300',
        className
      )}
      onClick={() => inputRef.current?.focus()}
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-accent-primary/5 via-transparent to-purple-500/5 pointer-events-none" />
      
      {/* Hidden input for capturing keystrokes */}
      <input
        ref={inputRef}
        type="text"
        className="absolute opacity-0 pointer-events-none"
        onKeyDown={handleKeyDown}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        disabled={!isActive}
      />

      {/* Instructions */}
      {showInstructions && !isStarted && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-4 left-1/2 -translate-x-1/2 text-sm text-dark-400 flex items-center gap-2 bg-dark-800/50 px-4 py-2 rounded-full border border-dark-700/30"
        >
          <motion.span 
            className="w-2 h-2 bg-accent-primary rounded-full"
            animate={{ scale: [1, 1.3, 1], opacity: [1, 0.7, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          Start typing to begin
        </motion.div>
      )}

      {/* Live Stats - Enhanced */}
      {isStarted && isActive && (
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="absolute top-4 right-4 flex items-center gap-4 text-sm"
        >
          <div className="flex items-center gap-2 bg-dark-800/50 px-3 py-1.5 rounded-full border border-dark-700/30">
            <span className="text-emerald-400 font-mono font-bold text-lg">{currentWPM}</span>
            <span className="text-dark-400 text-xs uppercase">WPM</span>
          </div>
          <div className="flex items-center gap-2 bg-dark-800/50 px-3 py-1.5 rounded-full border border-dark-700/30">
            <span className="text-cyan-400 font-mono font-bold text-lg">{currentAccuracy}</span>
            <span className="text-dark-400 text-xs uppercase">%</span>
          </div>
        </motion.div>
      )}

      {/* Text Display */}
      <div className="p-8 pt-14 pb-6 relative z-10">
        <div 
          className="font-mono text-2xl leading-relaxed tracking-wide select-none"
          style={{ 
            lineHeight: '2.5rem',
            maxHeight: '12rem',
            overflow: 'hidden',
          }}
        >
          {renderedChars}
        </div>
      </div>

      {/* Progress Bar - Enhanced with glow */}
      <div className="h-1.5 bg-dark-800/80">
        <motion.div
          className="h-full rounded-r-full"
          style={{ 
            background: 'linear-gradient(90deg, #10a37f, #34d399, #06b6d4)',
            boxShadow: '0 0 10px rgba(16, 163, 127, 0.5), 0 0 20px rgba(16, 163, 127, 0.3)',
          }}
          initial={{ width: '0%' }}
          animate={{ width: `${(currentIndex / text.length) * 100}%` }}
          transition={{ duration: 0.1 }}
        />
      </div>
    </div>
  );
};

export default TypingCanvas;
