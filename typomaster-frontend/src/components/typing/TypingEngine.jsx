/**
 * TypoMaster - Typing Engine Component
 * 
 * Core typing engine with cursor, character-by-character feedback,
 * progress bar, and focus management.
 */

import { useEffect, useCallback, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useTypingStore } from '../../stores/typingStore'
import { useAccessibilityStore } from '../../stores/accessibilityStore'

export default function TypingEngine({ text, onComplete, disabled = false }) {
  const containerRef = useRef(null)
  const caretRef = useRef(null)
  const [isFocused, setIsFocused] = useState(false)
  const [showFocusHint, setShowFocusHint] = useState(true)

  const {
    currentIndex, isActive, isComplete, typedChars,
    startSession, handleKeyPress, resetSession, exportSession,
    targetText, initSession,
  } = useTypingStore()

  const { playSound, cursorStyle } = useAccessibilityStore()

  // Initialize session with text
  useEffect(() => {
    if (text) initSession(text)
    return () => resetSession()
  }, [text])

  // Scroll caret into view
  useEffect(() => {
    if (caretRef.current) {
      caretRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' })
    }
  }, [currentIndex])

  // Handle completion
  useEffect(() => {
    if (isComplete && onComplete) {
      playSound('completion')
      onComplete()
    }
  }, [isComplete, onComplete, playSound])

  // Keyboard handler
  const onKeyDown = useCallback((e) => {
    if (disabled || isComplete) return
    if (e.key.length === 1 || e.key === 'Backspace' || e.key === ' ') e.preventDefault()
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key === 'Tab') return

    const result = handleKeyPress(e.key, text)
    if (result) {
      if (result.correct) playSound('keyClick')
      else if (!result.correct && e.key !== 'Backspace') playSound('keyError')
    }
  }, [disabled, isComplete, handleKeyPress, text, playSound])

  // Attach global key listener when focused
  useEffect(() => {
    if (!isFocused || disabled) return
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isFocused, onKeyDown, disabled])

  const handleContainerClick = () => {
    setIsFocused(true)
    setShowFocusHint(false)
  }

  const getCharClass = (index) => {
    if (index < typedChars.length) {
      return typedChars[index]?.correct ? 'typing-char--correct' : 'typing-char--incorrect'
    }
    if (index === currentIndex) return 'typing-char--current'
    return 'typing-char--pending'
  }

  if (!text) return null

  const progress = text.length > 0 ? (currentIndex / text.length) * 100 : 0

  return (
    <div
      ref={containerRef}
      onClick={handleContainerClick}
      className={`relative bg-white rounded-xl border p-6 md:p-8 cursor-text select-none overflow-hidden transition-colors duration-150 ${isFocused ? '' : ''
        } ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
      style={{
        borderColor: isFocused ? 'var(--terracotta)' : 'var(--border-light)',
        boxShadow: isFocused ? '0 0 0 3px rgba(224, 122, 95, 0.08)' : 'none',
      }}
    >
      {/* Focus hint */}
      <AnimatePresence>
        {!isFocused && showFocusHint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 z-10 bg-white/70 flex items-center justify-center rounded-xl"
          >
            <div className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-lg border text-dark-500 text-sm" style={{ borderColor: 'var(--border-light)' }}>
              Click here to start typing
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Blur overlay when unfocused */}
      <AnimatePresence>
        {!isFocused && !showFocusHint && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 z-10 bg-white/50 flex items-center justify-center rounded-xl cursor-pointer"
            onClick={handleContainerClick}
          >
            <span className="text-dark-400 text-sm">Click to resume</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Typing text */}
      <div className="typing-container relative" role="textbox" tabIndex={0}>
        {text.split('').map((char, index) => (
          <span
            key={index}
            ref={index === currentIndex ? caretRef : null}
            className={`typing-char ${getCharClass(index)} ${char === ' ' ? 'typing-char--space' : ''}`}
          >
            {index === currentIndex && isFocused && (
              <span className="caret" />
            )}
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </div>

      {/* Progress bar */}
      <div className="mt-6 h-1 rounded-full" style={{ background: '#EDEAE5' }}>
        <div
          className="h-full rounded-full transition-all duration-150 ease-out"
          style={{ width: `${progress}%`, background: 'var(--terracotta)' }}
        />
      </div>
    </div>
  )
}
