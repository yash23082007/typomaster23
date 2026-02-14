/**
 * TypoMaster - Typing Engine Store
 * 
 * High-performance state management for the typing engine.
 * Uses Zustand for minimal re-renders during high-frequency keystroke events.
 * 
 * Key Features:
 * - Keystroke event capture (keydown, keyup, timestamps)
 * - Flight time calculation (time between keyup of prev key and keydown of current)
 * - Dwell time calculation (time key is held down)
 * - Real-time WPM and accuracy tracking
 * - Live WPM history for graphing
 * - Burst speed tracking
 * - Session event log for replay
 */

import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'

// Helper to calculate WPM
const calculateWPM = (correctChars, elapsedTimeMs) => {
  if (elapsedTimeMs <= 0) return 0
  const minutes = elapsedTimeMs / 60000
  const words = correctChars / 5 // Standard: 5 chars = 1 word
  return Math.round(words / minutes)
}

// Helper to calculate accuracy
const calculateAccuracy = (correctChars, totalChars) => {
  if (totalChars === 0) return 100
  return Math.round((correctChars / totalChars) * 1000) / 10
}

// Helper to calculate consistency (standard deviation of intervals)
const calculateConsistency = (intervals) => {
  if (intervals.length < 2) return 0
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length
  const variance = intervals.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / intervals.length
  return Math.round(Math.sqrt(variance) * 10) / 10
}

const initialState = {
  // Session identification
  sessionId: null,
  userId: null,

  // Text to type
  targetText: '',

  // Current position
  currentIndex: 0,

  // Last key pressed (for keyboard heatmap highlighting)
  lastKey: null,

  // Typed characters record
  typedChars: [], // { char, correct, timestamp }

  // Keystroke events (for replay and analysis)
  events: [], // { char, timestamp, event: 'down'|'up', keyCode }

  // Key state tracking (for dwell time)
  keyDownTimes: {}, // { key: timestamp }

  // Previous key up time (for flight time)
  lastKeyUpTime: null,

  // Calculated metrics
  metrics: {
    wpm: 0,
    rawWpm: 0,
    cpm: 0,
    accuracy: 100,
    consistency: 0,
    correctChars: 0,
    incorrectChars: 0,
    totalChars: 0,
    backspaceCount: 0,
  },

  // Error tracking
  errorMap: {}, // { key: count }
  mistypedPairs: [], // { expected, actual, timestamp }

  // Timing
  startTime: null,
  endTime: null,
  elapsedTime: 0,

  // Flight and dwell times for advanced analytics
  flightTimes: [], // Time between consecutive keypresses
  dwellTimes: [], // Time each key is held down

  // Live WPM history (for live graph during typing)
  wpmHistory: [], // { time: elapsedTimeMs, wpm, rawWpm }

  // Burst speed tracking
  burstSpeeds: [], // WPM for each "burst" (series of correct chars)
  currentBurstStart: null,
  currentBurstChars: 0,

  // Test state
  isActive: false,
  isComplete: false,
  isPaused: false,
}

export const useTypingStore = create(
  subscribeWithSelector((set, get) => ({
    ...initialState,

    // Initialize a new typing session
    initSession: (text, userId = null) => {
      const sessionId = uuidv4()
      set({
        ...initialState,
        sessionId,
        userId,
        targetText: text,
        isActive: false,
        isComplete: false,
      })
      return sessionId
    },

    // Start the typing session (on first keypress)
    startSession: (text) => {
      const state = get()
      if (state.startTime) return // Already started

      // If text provided and no target text set, initialize
      if (text && !state.targetText) {
        get().initSession(text)
      }

      set({
        startTime: Date.now(),
        isActive: true,
        targetText: text || state.targetText,
        sessionId: state.sessionId || uuidv4(),
        currentBurstStart: Date.now(),
      })
    },

    // Simplified key handler used by TypingEngine component
    handleKeyPress: (key, text) => {
      const state = get()

      if (state.isComplete || state.isPaused) return null

      const timestamp = Date.now()

      // Start session on first key
      if (!state.startTime && key.length === 1) {
        get().startSession(text)
      }

      // Track last key
      set({ lastKey: key })

      // Record event
      const event = {
        char: key,
        timestamp,
        event: 'down',
      }

      // Calculate flight time
      let flightTime = null
      if (state.lastKeyUpTime) {
        flightTime = timestamp - state.lastKeyUpTime
      }

      set({
        events: [...state.events, event],
        lastKeyUpTime: timestamp,
        flightTimes: flightTime ? [...state.flightTimes, flightTime] : state.flightTimes,
      })

      // Handle backspace
      if (key === 'Backspace') {
        get().handleBackspace(timestamp)
        return { correct: false, completed: false }
      }

      // Ignore modifier keys and special keys
      if (key.length > 1 && key !== ' ') return null

      // Process typed character
      const completed = get().processChar(key, timestamp)
      const updatedState = get()
      const isCorrect = updatedState.typedChars[updatedState.typedChars.length - 1]?.correct

      return { correct: isCorrect, completed }
    },

    // Handle keydown event (advanced API)
    handleKeyDown: (key, keyCode, timestamp = Date.now()) => {
      const state = get()

      if (state.isComplete || state.isPaused) return

      // Start session on first key
      if (!state.startTime) {
        get().startSession()
      }

      set({ lastKey: key })

      // Record keydown event
      const event = {
        char: key,
        timestamp,
        event: 'down',
        keyCode,
      }

      // Track key down time for dwell calculation
      const keyDownTimes = { ...state.keyDownTimes, [key]: timestamp }

      // Calculate flight time (time since last keyup)
      let flightTime = null
      if (state.lastKeyUpTime) {
        flightTime = timestamp - state.lastKeyUpTime
      }

      set({
        events: [...state.events, event],
        keyDownTimes,
        flightTimes: flightTime ? [...state.flightTimes, flightTime] : state.flightTimes,
      })

      // Handle special keys
      if (key === 'Backspace') {
        get().handleBackspace(timestamp)
        return
      }

      // Ignore modifier keys and special keys
      if (key.length > 1 && key !== ' ') return

      // Process typed character
      get().processChar(key, timestamp)
    },

    // Handle keyup event
    handleKeyUp: (key, keyCode, timestamp = Date.now()) => {
      const state = get()

      // Record keyup event
      const event = {
        char: key,
        timestamp,
        event: 'up',
        keyCode,
      }

      // Calculate dwell time
      let dwellTime = null
      if (state.keyDownTimes[key]) {
        dwellTime = timestamp - state.keyDownTimes[key]
      }

      // Remove from keyDownTimes
      const keyDownTimes = { ...state.keyDownTimes }
      delete keyDownTimes[key]

      set({
        events: [...state.events, event],
        keyDownTimes,
        lastKeyUpTime: timestamp,
        dwellTimes: dwellTime ? [...state.dwellTimes, dwellTime] : state.dwellTimes,
      })
    },

    // Process a typed character
    processChar: (char, timestamp) => {
      const state = get()
      const { targetText, currentIndex, typedChars, errorMap, mistypedPairs, metrics } = state

      if (currentIndex >= targetText.length) return false

      const expectedChar = targetText[currentIndex]
      const isCorrect = char === expectedChar

      // Record typed char
      const newTypedChar = {
        char,
        expected: expectedChar,
        correct: isCorrect,
        timestamp,
        index: currentIndex,
      }

      // Update error tracking
      let newErrorMap = errorMap
      let newMistypedPairs = mistypedPairs

      if (!isCorrect) {
        const errorKey = expectedChar.toLowerCase()
        newErrorMap = {
          ...errorMap,
          [errorKey]: (errorMap[errorKey] || 0) + 1,
        }
        newMistypedPairs = [
          ...mistypedPairs,
          { expected: expectedChar, actual: char, timestamp },
        ]
      }

      // Calculate new metrics
      const newTypedChars = [...typedChars, newTypedChar]
      const totalChars = newTypedChars.length
      const correctChars = newTypedChars.filter(c => c.correct).length
      const incorrectChars = totalChars - correctChars
      const elapsedTime = timestamp - state.startTime

      const wpm = calculateWPM(correctChars, elapsedTime)
      const rawWpm = calculateWPM(totalChars, elapsedTime)
      const cpm = elapsedTime > 0 ? Math.round((correctChars / (elapsedTime / 60000))) : 0
      const accuracy = calculateAccuracy(correctChars, totalChars)
      const consistency = calculateConsistency(state.flightTimes)

      const newMetrics = {
        ...metrics,
        wpm,
        rawWpm,
        cpm,
        accuracy,
        consistency,
        correctChars,
        incorrectChars,
        totalChars,
      }

      const newIndex = currentIndex + 1
      const isComplete = newIndex >= targetText.length

      // Track WPM history every 500ms or on completion
      let newWpmHistory = state.wpmHistory
      const lastHistoryTime = newWpmHistory.length > 0 ? newWpmHistory[newWpmHistory.length - 1].time : 0
      if (elapsedTime - lastHistoryTime >= 500 || isComplete) {
        newWpmHistory = [...newWpmHistory, { time: elapsedTime, wpm, rawWpm }]
      }

      // Track burst speed
      let burstSpeeds = state.burstSpeeds
      let currentBurstStart = state.currentBurstStart
      let currentBurstChars = state.currentBurstChars

      if (isCorrect) {
        currentBurstChars++
      } else {
        // End current burst
        if (currentBurstChars >= 3 && currentBurstStart) {
          const burstDuration = timestamp - currentBurstStart
          const burstWpm = calculateWPM(currentBurstChars, burstDuration)
          burstSpeeds = [...burstSpeeds, burstWpm]
        }
        currentBurstStart = timestamp
        currentBurstChars = 0
      }

      set({
        typedChars: newTypedChars,
        currentIndex: newIndex,
        errorMap: newErrorMap,
        mistypedPairs: newMistypedPairs,
        metrics: newMetrics,
        elapsedTime,
        isComplete,
        endTime: isComplete ? timestamp : null,
        isActive: !isComplete,
        wpmHistory: newWpmHistory,
        burstSpeeds,
        currentBurstStart,
        currentBurstChars,
      })

      // Return completion status for external handling
      return isComplete
    },

    // Handle backspace
    handleBackspace: (timestamp) => {
      const state = get()
      const { currentIndex, typedChars, metrics } = state

      if (currentIndex === 0) return

      // Remove last typed char
      const newTypedChars = typedChars.slice(0, -1)
      const newIndex = currentIndex - 1

      // Recalculate metrics
      const totalChars = newTypedChars.length
      const correctChars = newTypedChars.filter(c => c.correct).length
      const elapsedTime = timestamp - state.startTime

      const wpm = calculateWPM(correctChars, elapsedTime)
      const accuracy = calculateAccuracy(correctChars, totalChars)

      set({
        typedChars: newTypedChars,
        currentIndex: newIndex,
        metrics: {
          ...metrics,
          wpm,
          accuracy,
          correctChars,
          incorrectChars: totalChars - correctChars,
          totalChars,
          backspaceCount: metrics.backspaceCount + 1,
        },
        elapsedTime,
      })
    },

    // Pause/Resume session
    togglePause: () => {
      set(state => ({ isPaused: !state.isPaused }))
    },

    // Reset session
    resetSession: () => {
      const state = get()
      set({
        ...initialState,
        targetText: state.targetText,
        sessionId: uuidv4(),
        userId: state.userId,
      })
    },

    // Export session data in a format compatible with sessionStore.addSession
    exportSession: () => {
      const state = get()
      if (!state.startTime) return null

      return {
        session_id: state.sessionId,
        user_id: state.userId,
        events: state.events,
        metrics: { ...state.metrics },
        target_text: state.targetText,
        typed_chars: state.typedChars,
        error_map: state.errorMap,
        mistyped_pairs: state.mistypedPairs,
        flight_times: state.flightTimes,
        dwell_times: state.dwellTimes,
        wpm_history: state.wpmHistory,
        burst_speeds: state.burstSpeeds,
        start_time: state.startTime,
        end_time: state.endTime || Date.now(),
        elapsed_time: state.elapsedTime,
        // Flat fields for convenience (used by replay page)
        wpm: state.metrics.wpm,
        accuracy: state.metrics.accuracy,
        consistency: state.metrics.consistency,
        totalChars: state.metrics.totalChars,
        startTime: state.startTime,
        endTime: state.endTime || Date.now(),
        targetText: state.targetText,
      }
    },

    // Get session data for saving/replay (legacy API)
    getSessionData: () => {
      return get().exportSession()
    },

    // Get top error keys (for AI analysis)
    getTopErrorKeys: (limit = 3) => {
      const state = get()
      return Object.entries(state.errorMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, limit)
        .map(([key, count]) => ({ key, count }))
    },

    // Update elapsed time (for timer display)
    updateElapsedTime: () => {
      const state = get()
      if (state.startTime && state.isActive && !state.isPaused) {
        set({ elapsedTime: Date.now() - state.startTime })
      }
    },
  }))
)

// Selector hooks for optimized re-renders
export const useTypingMetrics = () => useTypingStore(state => state.metrics)
export const useTypingProgress = () => useTypingStore(state => ({
  currentIndex: state.currentIndex,
  totalLength: state.targetText.length,
  progress: state.targetText.length > 0
    ? (state.currentIndex / state.targetText.length) * 100
    : 0
}))
export const useTypingStatus = () => useTypingStore(state => ({
  isActive: state.isActive,
  isComplete: state.isComplete,
  isPaused: state.isPaused,
}))
