/**
 * TypoMaster - Timer
 * 
 * Countdown or elapsed timer for typing sessions.
 */

import { useState, useEffect, useRef } from 'react'
import { Clock, Pause, Play } from 'lucide-react'

export default function Timer({ mode = 'countdown', duration = 60, isRunning, onComplete }) {
  const [timeLeft, setTimeLeft] = useState(mode === 'countdown' ? duration : 0)
  const [isPaused, setIsPaused] = useState(false)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (mode === 'countdown') setTimeLeft(duration)
  }, [duration, mode])

  useEffect(() => {
    if (isRunning && !isPaused) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (mode === 'countdown') {
            if (prev <= 1) {
              clearInterval(intervalRef.current)
              onComplete?.()
              return 0
            }
            return prev - 1
          }
          return prev + 1
        })
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [isRunning, isPaused, mode, onComplete])

  // Reset when not running
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(mode === 'countdown' ? duration : 0)
      setIsPaused(false)
    }
  }, [isRunning, duration, mode])

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const progress = mode === 'countdown' ? ((duration - timeLeft) / duration) * 100 : 0
  const isUrgent = mode === 'countdown' && timeLeft <= 10 && timeLeft > 0

  return (
    <div
      className="bg-white rounded-xl border p-4"
      style={{ borderColor: 'var(--border-light)' }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-dark-400" />
          <span
            className={`text-2xl font-bold font-mono ${isUrgent ? 'text-red-500' : 'text-dark-900'
              }`}
          >
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </span>
        </div>

        {isRunning && (
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="w-7 h-7 rounded-md flex items-center justify-center text-dark-400 hover:text-dark-600 hover:bg-dark-100/30 transition-colors"
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Progress bar */}
      {mode === 'countdown' && (
        <div className="mt-3 h-1 rounded-full" style={{ background: '#EDEAE5' }}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-linear"
            style={{
              width: `${progress}%`,
              background: isUrgent ? '#C4463A' : 'var(--terracotta)',
            }}
          />
        </div>
      )}
    </div>
  )
}
