/**
 * TypoMaster - Practice Page
 * 
 * Typing practice with timer, live stats, category selection,
 * keyboard heatmap, and results modal.
 */

import { useState, useCallback, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  RotateCcw, Clock, Zap, Trophy, Target, Flame, Star, Award,
} from 'lucide-react'
import TypingEngine from '../components/typing/TypingEngine'
import LiveStats from '../components/typing/LiveStats'
import Timer from '../components/typing/Timer'
import KeyboardHeatmap from '../components/typing/KeyboardHeatmap'
import { useTypingStore, useTypingMetrics } from '../stores/typingStore'
import { useSessionStore } from '../stores/sessionStore'
import { useStreakStore } from '../stores/streakStore'
import { getRandomText, getDailyChallenge } from '../data/textSamples'
import clsx from 'clsx'

const categories = [
  { value: 'english', label: 'English' },
  { value: 'programming', label: 'Code' },
  { value: 'quotes', label: 'Quotes' },
  { value: 'numbers', label: 'Numbers' },
]

const durations = [30, 60, 120]

export default function Practice() {
  const [category, setCategory] = useState('english')
  const [duration, setDuration] = useState(60)
  const [text, setText] = useState('')
  const [isFinished, setIsFinished] = useState(false)
  const [isDailyChallenge, setIsDailyChallenge] = useState(false)

  const {
    isActive, currentIndex, resetSession, lastKey, exportSession,
  } = useTypingStore()
  const metrics = useTypingMetrics()
  const { addSession, getAggregateStats, sessions } = useSessionStore()
  const { recordDay, currentStreak, longestStreak } = useStreakStore()

  const dailyChallenge = useMemo(() => getDailyChallenge(), [])

  // Load initial text
  useEffect(() => {
    setText(getRandomText(category))
  }, [category])

  // Timer complete
  const handleTimerComplete = useCallback(() => {
    setIsFinished(true)
    const sessionData = exportSession()
    if (sessionData) {
      addSession(sessionData)
      recordDay()
    }
  }, [exportSession, addSession, recordDay])

  // Text complete
  const handleTextComplete = useCallback(() => {
    setIsFinished(true)
    const sessionData = exportSession()
    if (sessionData) {
      addSession(sessionData)
      recordDay()
    }
  }, [exportSession, addSession, recordDay])

  // Restart
  const handleRestart = useCallback(() => {
    resetSession()
    setIsFinished(false)
    setText(isDailyChallenge ? dailyChallenge.text : getRandomText(category))
  }, [category, isDailyChallenge, dailyChallenge, resetSession])

  // Start daily challenge
  const handleDailyChallenge = useCallback(() => {
    resetSession()
    setIsFinished(false)
    setIsDailyChallenge(true)
    setText(dailyChallenge.text)
  }, [dailyChallenge, resetSession])

  // Personal bests
  const personalBests = useMemo(() => {
    if (!sessions.length) return null
    const stats = getAggregateStats()
    return {
      bestWpm: stats.bestWpm || 0,
      bestAccuracy: stats.bestAccuracy || 0,
    }
  }, [sessions, getAggregateStats])

  const isNewRecord = isFinished && personalBests &&
    (metrics.wpm > personalBests.bestWpm || metrics.accuracy > personalBests.bestAccuracy)

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-xl font-bold text-dark-900 tracking-tight">Practice</h1>
          <p className="text-sm text-dark-400">Improve your speed and accuracy</p>
        </div>

        <button
          onClick={handleRestart}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-dark-400 hover:text-dark-600 hover:bg-dark-100/30 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Controls Row */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {/* Category */}
        <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border-light)' }}>
          {categories.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => { setCategory(value); setIsDailyChallenge(false) }}
              className={clsx(
                'px-3 py-1.5 text-sm transition-colors duration-150',
                category === value && !isDailyChallenge
                  ? 'bg-dark-900 text-white'
                  : 'bg-white text-dark-500 hover:text-dark-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Duration */}
        <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border-light)' }}>
          {durations.map((d) => (
            <button
              key={d}
              onClick={() => setDuration(d)}
              className={clsx(
                'px-3 py-1.5 text-sm font-mono transition-colors duration-150',
                duration === d
                  ? 'bg-dark-900 text-white'
                  : 'bg-white text-dark-500 hover:text-dark-700'
              )}
            >
              {d}s
            </button>
          ))}
        </div>

        {/* Daily Challenge */}
        <button
          onClick={handleDailyChallenge}
          className={clsx(
            'px-3 py-1.5 text-sm rounded-lg border transition-colors duration-150',
            isDailyChallenge
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-white text-dark-500 hover:text-dark-700'
          )}
          style={!isDailyChallenge ? { borderColor: 'var(--border-light)' } : undefined}
        >
          ⚡ Daily Challenge
        </button>
      </div>

      {/* Streak + Bests */}
      {(currentStreak > 0 || personalBests) && (
        <div className="flex items-center gap-3 mb-5 text-sm">
          {currentStreak > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 rounded-md border border-orange-100 text-orange-600">
              <Flame className="w-3.5 h-3.5" />
              <span className="font-medium">{currentStreak} day streak</span>
            </div>
          )}
          {personalBests && personalBests.bestWpm > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-dark-500" style={{ borderColor: 'var(--border-light)' }}>
              <Star className="w-3.5 h-3.5 text-amber-500" />
              <span>Best: {personalBests.bestWpm} WPM</span>
            </div>
          )}
        </div>
      )}

      {/* Timer */}
      <div className="mb-4">
        <Timer
          mode="countdown"
          duration={duration}
          isRunning={isActive && !isFinished}
          onComplete={handleTimerComplete}
        />
      </div>

      {/* Live Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <LiveStats />
      </div>

      {/* Typing Area */}
      <div className="mb-5">
        {text && (
          <TypingEngine
            text={text}
            onComplete={handleTextComplete}
            disabled={isFinished}
          />
        )}
      </div>

      {/* Keyboard Heatmap */}
      <KeyboardHeatmap activeKey={lastKey} />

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
              <h2 className="text-lg font-bold text-dark-900 mb-1">Session Complete</h2>
              <p className="text-sm text-dark-400 mb-5">
                {isDailyChallenge ? 'Daily challenge finished!' : 'Great work! Keep practicing.'}
              </p>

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

              {isNewRecord && (
                <div className="flex items-center justify-center gap-1.5 mb-4 text-sm text-amber-600">
                  <Award className="w-4 h-4" />
                  <span className="font-medium">New Personal Record!</span>
                </div>
              )}

              <button onClick={handleRestart} className="btn-primary w-full">
                <RotateCcw className="w-4 h-4" />
                Practice Again
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
