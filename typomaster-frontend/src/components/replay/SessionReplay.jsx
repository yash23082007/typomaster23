/**
 * TypoMaster - Session Replay Player
 * 
 * Replay recorded typing sessions with playback controls.
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Play, Pause, RotateCcw, FastForward, Rewind, SkipBack, SkipForward } from 'lucide-react'
import clsx from 'clsx'

export default function SessionReplay({ sessionData, onClose }) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentEventIndex, setCurrentEventIndex] = useState(0)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [displayText, setDisplayText] = useState('')
  const [cursorPosition, setCursorPosition] = useState(0)

  const playbackRef = useRef(null)
  const { events = [], targetText = '', metadata = {} } = sessionData || {}

  const progress = events.length > 0 ? (currentEventIndex / events.length) * 100 : 0
  const currentTimestamp = events[currentEventIndex]?.timestamp || 0
  const totalDuration = events.length > 0 ? events[events.length - 1].timestamp - events[0].timestamp : 0

  const formatTime = (ms) => {
    const seconds = Math.floor(ms / 1000)
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    const millis = Math.floor((ms % 1000) / 10)
    return `${mins}:${secs.toString().padStart(2, '0')}.${millis.toString().padStart(2, '0')}`
  }

  const applyEvent = useCallback((event) => {
    if (event.event === 'down') {
      if (event.char === 'Backspace') {
        setDisplayText(prev => prev.slice(0, -1))
        setCursorPosition(prev => Math.max(0, prev - 1))
      } else if (event.char.length === 1) {
        setDisplayText(prev => prev + event.char)
        setCursorPosition(prev => prev + 1)
      }
    }
  }, [])

  useEffect(() => {
    if (!isPlaying || currentEventIndex >= events.length) { setIsPlaying(false); return }
    const currentEvent = events[currentEventIndex]
    const nextEvent = events[currentEventIndex + 1]
    if (!nextEvent) { applyEvent(currentEvent); setIsPlaying(false); return }
    const delay = (nextEvent.timestamp - currentEvent.timestamp) / playbackSpeed
    playbackRef.current = setTimeout(() => {
      applyEvent(currentEvent)
      setCurrentEventIndex(prev => prev + 1)
    }, Math.max(10, delay))
    return () => { if (playbackRef.current) clearTimeout(playbackRef.current) }
  }, [isPlaying, currentEventIndex, events, playbackSpeed, applyEvent])

  const handleReset = () => {
    setIsPlaying(false); setCurrentEventIndex(0); setDisplayText(''); setCursorPosition(0)
    if (playbackRef.current) clearTimeout(playbackRef.current)
  }

  const handleSkipForward = () => {
    const newIndex = Math.min(currentEventIndex + 10, events.length - 1)
    for (let i = currentEventIndex; i <= newIndex; i++) applyEvent(events[i])
    setCurrentEventIndex(newIndex)
  }

  const handleSkipBackward = () => {
    const newIndex = Math.max(currentEventIndex - 10, 0)
    handleReset()
    setTimeout(() => { for (let i = 0; i < newIndex; i++) applyEvent(events[i]); setCurrentEventIndex(newIndex) }, 0)
  }

  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const percentage = (e.clientX - rect.left) / rect.width
    const targetIndex = Math.floor(percentage * events.length)
    handleReset()
    setTimeout(() => { for (let i = 0; i < targetIndex; i++) applyEvent(events[i]); setCurrentEventIndex(targetIndex) }, 0)
  }

  const speedOptions = [0.25, 0.5, 1, 1.5, 2, 4]

  if (!sessionData || events.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-card text-center py-12">
        <p className="text-slate-400 text-sm">No session data to replay</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-card p-6">
      {/* Session info */}
      <div className="flex justify-between items-start mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">Session Replay</h3>
          <p className="text-xs text-slate-500">{new Date(metadata.startTime).toLocaleString()}</p>
        </div>
        <div className="text-right text-xs text-slate-500">
          <p>WPM: <span className="font-mono text-blue-600">{metadata.wpm || 'N/A'}</span></p>
          <p>Accuracy: <span className="font-mono text-emerald-600">{metadata.accuracy || 'N/A'}%</span></p>
        </div>
      </div>

      {/* Target text */}
      <div className="mb-4 p-3 bg-slate-50 rounded-xl border border-slate-100">
        <p className="text-[10px] text-slate-400 mb-1 uppercase tracking-wider font-medium">Target Text</p>
        <p className="text-slate-600 font-mono text-xs">{targetText}</p>
      </div>

      {/* Replay display */}
      <div className="relative p-5 bg-slate-50 rounded-xl border border-slate-100 mb-5 min-h-[100px]">
        <p className="font-mono text-base leading-relaxed">
          {displayText.split('').map((char, index) => {
            const isCorrect = char === targetText[index]
            return (
              <span key={index} className={isCorrect ? 'text-slate-900' : 'text-red-600'}>{char === ' ' ? '\u00A0' : char}</span>
            )
          })}
          <span className="animate-pulse text-primary-600 font-light">|</span>
        </p>
      </div>

      {/* Timeline */}
      <div className="relative h-1.5 bg-slate-200 rounded-full mb-3 cursor-pointer" onClick={handleSeek}>
        <motion.div className="absolute top-0 left-0 h-full bg-primary-500 rounded-full" style={{ width: `${progress}%` }} />
        <motion.div className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow border-2 border-primary-500" style={{ left: `calc(${progress}% - 6px)` }} />
      </div>

      <div className="flex justify-between text-[10px] text-slate-400 mb-4 font-mono">
        <span>{formatTime(currentTimestamp - (events[0]?.timestamp || 0))}</span>
        <span>{formatTime(totalDuration)}</span>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-2">
        <button onClick={handleReset} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors">
          <SkipBack className="w-3.5 h-3.5" />
        </button>
        <button onClick={handleSkipBackward} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors">
          <Rewind className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => setIsPlaying(!isPlaying)}
          className="w-11 h-11 rounded-xl bg-primary-600 hover:bg-primary-700 flex items-center justify-center text-white transition-colors shadow-sm">
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
        <button onClick={handleSkipForward} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors">
          <FastForward className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => { handleReset(); setTimeout(() => { events.forEach(e => applyEvent(e)); setCurrentEventIndex(events.length - 1) }, 0) }}
          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors">
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Speed */}
      <div className="mt-5 flex items-center justify-center gap-2">
        <span className="text-xs text-slate-500">Speed:</span>
        <div className="flex gap-1">
          {speedOptions.map(speed => (
            <button key={speed} onClick={() => setPlaybackSpeed(speed)}
              className={clsx('px-2.5 py-1 rounded-lg text-xs font-medium transition-colors',
                playbackSpeed === speed ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500 hover:text-slate-700'
              )}>{speed}x</button>
          ))}
        </div>
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100">
        <p className="text-[10px] text-slate-400">Event {currentEventIndex + 1} of {events.length}</p>
      </div>
    </div>
  )
}
