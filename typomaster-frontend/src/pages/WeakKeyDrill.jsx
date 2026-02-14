/**
 * TypoMaster - Weak Key Drill Page
 * 
 * Targeted practice for frequently-missed keys.
 */

import { useState, useMemo, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Brain, RotateCcw, Zap, Target, Trophy, Award } from 'lucide-react'
import TypingEngine from '../components/typing/TypingEngine'
import Timer from '../components/typing/Timer'
import LiveStats from '../components/typing/LiveStats'
import { useTypingStore, useTypingMetrics } from '../stores/typingStore'
import { useSessionStore } from '../stores/sessionStore'

const generateDrillText = (weakKeys) => {
  if (!weakKeys || weakKeys.length === 0) return 'the quick brown fox jumps over the lazy dog'
  const words = [
    'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'I',
    'it', 'for', 'not', 'on', 'with', 'he', 'as', 'you', 'do', 'at',
    'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say', 'her', 'she',
    'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what',
    'so', 'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me',
    'when', 'make', 'can', 'like', 'time', 'no', 'just', 'him', 'know', 'take',
    'people', 'into', 'year', 'your', 'good', 'some', 'could', 'them', 'see', 'other',
  ]
  const targetWords = words.filter(w =>
    weakKeys.some(k => w.toLowerCase().includes(k.toLowerCase()))
  )
  const pool = targetWords.length >= 10 ? targetWords : words
  const result = []
  for (let i = 0; i < 30; i++) {
    result.push(pool[Math.floor(Math.random() * pool.length)])
  }
  return result.join(' ')
}

export default function WeakKeyDrill() {
  const [text, setText] = useState('')
  const [isFinished, setIsFinished] = useState(false)
  const { isActive, resetSession, exportSession } = useTypingStore()
  const metrics = useTypingMetrics()
  const { sessions, addSession, getAggregateStats } = useSessionStore()

  const weakKeys = useMemo(() => {
    const stats = getAggregateStats()
    const errors = stats.errorsByKey || {}
    return Object.entries(errors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([key]) => key)
  }, [sessions])

  useEffect(() => {
    setText(generateDrillText(weakKeys))
  }, [weakKeys])

  const handleComplete = useCallback(() => {
    setIsFinished(true)
    const sessionData = exportSession()
    if (sessionData) addSession(sessionData)
  }, [exportSession, addSession])

  const handleRestart = useCallback(() => {
    resetSession()
    setIsFinished(false)
    setText(generateDrillText(weakKeys))
  }, [weakKeys, resetSession])

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-dark-900 tracking-tight flex items-center gap-2">
            <Brain className="w-5 h-5 text-dark-400" />
            Weak Key Drill
          </h1>
          <p className="text-sm text-dark-400">Targeted practice for your weakest keys</p>
        </div>

        <button
          onClick={handleRestart}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-400 hover:text-dark-600 hover:bg-dark-100/30 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Weak Keys */}
      {weakKeys.length > 0 && (
        <div className="mb-5">
          <div className="text-xs text-dark-400 mb-2 uppercase tracking-wider font-medium">
            Focus keys
          </div>
          <div className="flex gap-2">
            {weakKeys.map((key) => (
              <span
                key={key}
                className="w-9 h-9 flex items-center justify-center bg-white border rounded-lg font-mono text-sm font-semibold text-dark-700"
                style={{ borderColor: 'var(--border-light)' }}
              >
                {key.toUpperCase()}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* No weak keys info */}
      {weakKeys.length === 0 && (
        <div className="bg-white rounded-xl border p-8 text-center mb-5" style={{ borderColor: 'var(--border-light)' }}>
          <Brain className="w-10 h-10 text-dark-200 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-dark-900 mb-1">No weak keys detected</h3>
          <p className="text-sm text-dark-400">Complete some practice sessions first. We'll identify your most problematic keys.</p>
        </div>
      )}

      {/* Timer */}
      <div className="mb-4">
        <Timer
          mode="elapsed"
          isRunning={isActive && !isFinished}
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <LiveStats />
      </div>

      {/* Typing Area */}
      {text && (
        <div className="mb-5">
          <TypingEngine
            text={text}
            onComplete={handleComplete}
            disabled={isFinished}
          />
        </div>
      )}

      {/* Results Modal */}
      <AnimatePresence>
        {isFinished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(44, 41, 37, 0.3)' }}
            onClick={handleRestart}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="bg-white rounded-xl border max-w-sm w-full p-6 text-center"
              style={{ borderColor: 'var(--border-light)', boxShadow: '0 16px 48px rgba(0,0,0,0.12)' }}
              onClick={e => e.stopPropagation()}
            >
              <Trophy className="w-8 h-8 text-amber-500 mx-auto mb-4" />
              <h2 className="text-lg font-bold text-dark-900 mb-1">Drill Complete</h2>
              <p className="text-sm text-dark-400 mb-5">Great work on those weak keys!</p>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="rounded-lg p-3" style={{ background: 'var(--bg-raised)' }}>
                  <div className="text-2xl font-bold font-mono" style={{ color: 'var(--terracotta)' }}>{metrics.wpm}</div>
                  <div className="text-xs text-dark-400 mt-0.5">WPM</div>
                </div>
                <div className="rounded-lg p-3" style={{ background: 'var(--bg-raised)' }}>
                  <div className="text-2xl font-bold font-mono text-emerald-600">{metrics.accuracy}%</div>
                  <div className="text-xs text-dark-400 mt-0.5">Accuracy</div>
                </div>
              </div>

              <button onClick={handleRestart} className="btn-primary w-full">
                <RotateCcw className="w-4 h-4" />
                Try Again
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
