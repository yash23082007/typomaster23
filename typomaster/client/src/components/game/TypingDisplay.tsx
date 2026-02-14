import { useRef, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';
import type { GameStatus } from '@/types';
import { useUserStore } from '@/store/useUserStore';

interface TypingDisplayProps {
  text: string;
  currentPosition: number;
  input: string;
  status: GameStatus;
  errorPositions?: number[];
}

export default function TypingDisplay({
  text,
  currentPosition,
  input,
  status,
  errorPositions = [],
}: TypingDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const { settings } = useUserStore();

  // Auto-scroll to keep cursor visible
  useEffect(() => {
    if (cursorRef.current && containerRef.current) {
      const cursor = cursorRef.current;
      const container = containerRef.current;
      const cursorRect = cursor.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      if (cursorRect.bottom > containerRect.bottom - 50) {
        container.scrollTop += cursorRect.height * 2;
      }
    }
  }, [currentPosition]);

  // Render characters with appropriate styling
  const characters = useMemo(() => {
    return text.split('').map((char, index) => {
      const isTyped = index < input.length;
      const isCurrent = index === currentPosition;
      const isCorrect = isTyped && input[index] === char;
      const isError = isTyped && input[index] !== char;
      const isPending = !isTyped && !isCurrent;
      const wasError = errorPositions.includes(index);

      return (
        <span
          key={index}
          ref={isCurrent ? cursorRef : undefined}
          className={clsx(
            'typing-char',
            isCorrect && 'typing-char-correct',
            isError && 'typing-char-error',
            isCurrent && status === 'running' && 'typing-char-current',
            isPending && 'typing-char-pending',
            wasError && isCorrect && 'underline decoration-yellow-500 decoration-wavy'
          )}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      );
    });
  }, [text, input, currentPosition, status, errorPositions]);

  // Font style based on settings
  const fontStyle = {
    fontFamily: `var(--font-typing, ${
      settings.fontFamily === 'dyslexic' 
        ? 'OpenDyslexic, Comic Sans MS, sans-serif'
        : settings.fontFamily === 'sans'
        ? 'Inter, system-ui, sans-serif'
        : 'JetBrains Mono, monospace'
    })`,
    lineHeight: settings.lineHeight === 'loose' 
      ? '2.5' 
      : settings.lineHeight === 'relaxed' 
      ? '2' 
      : '1.75',
  };

  return (
    <div
      ref={containerRef}
      className={clsx(
        'card p-8 min-h-[200px] max-h-[400px] overflow-y-auto',
        'text-2xl leading-relaxed select-none',
        settings.highContrast && 'border-2 border-white'
      )}
      style={fontStyle}
    >
      <div className="whitespace-pre-wrap break-words">
        {characters}
      </div>

      {/* Status overlays */}
      {status === 'idle' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 flex items-center justify-center bg-dark-900/80 backdrop-blur-sm rounded-xl"
        >
          <p className="text-dark-400 text-lg">
            Press <kbd className="px-2 py-1 bg-dark-700 rounded">Space</kbd> or click Start to begin
          </p>
        </motion.div>
      )}

      {status === 'finished' && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 flex items-center justify-center bg-dark-900/90 backdrop-blur-sm rounded-xl"
        >
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.2 }}
              className="text-6xl mb-4"
            >
              🎉
            </motion.div>
            <p className="text-2xl font-bold gradient-text">Complete!</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
