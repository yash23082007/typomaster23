/**
 * TypoMaster - Session Store
 * 
 * Manages session history and replay data.
 * Stores completed sessions for analytics and replay functionality.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useSessionStore = create(
  persist(
    (set, get) => ({
      // Completed sessions (stored for replay and analytics)
      sessions: [],

      // Currently selected session (for replay)
      currentReplaySession: null,

      // Max sessions to keep
      maxSessions: 100,

      // Add a completed session
      addSession: (sessionData) => {
        const sessions = get().sessions
        const newSession = {
          ...sessionData,
          savedAt: Date.now(),
        }

        // Keep only the latest maxSessions
        const updatedSessions = [newSession, ...sessions].slice(0, get().maxSessions)

        set({ sessions: updatedSessions })
        return newSession.session_id
      },

      // Get session by ID
      getSession: (sessionId) => {
        return get().sessions.find(s => s.session_id === sessionId)
      },

      // Set current replay session
      setReplaySession: (sessionId) => {
        const session = get().getSession(sessionId)
        set({ currentReplaySession: session })
        return session
      },

      // Clear replay session
      clearReplaySession: () => {
        set({ currentReplaySession: null })
      },

      // Delete a session
      deleteSession: (sessionId) => {
        set(state => ({
          sessions: state.sessions.filter(s => s.session_id !== sessionId)
        }))
      },

      // Clear all sessions
      clearAllSessions: () => {
        set({ sessions: [], currentReplaySession: null })
      },

      // Get recent sessions
      getRecentSessions: (limit = 10) => {
        return get().sessions.slice(0, limit)
      },

      // Get best session by WPM
      getBestSession: () => {
        const sessions = get().sessions
        if (sessions.length === 0) return null
        return sessions.reduce((best, session) =>
          (session.metrics?.wpm || 0) > (best.metrics?.wpm || 0) ? session : best
        )
      },

      // Get aggregate stats - returns field names matching Analytics page expectations
      getAggregateStats: () => {
        const sessions = get().sessions
        if (sessions.length === 0) {
          return {
            totalSessions: 0,
            bestWpm: 0,
            avgWpm: 0,
            avgAccuracy: 0,
            totalTime: 0,
            totalChars: 0,
            errorsByKey: {},
          }
        }

        const totalSessions = sessions.length
        const wpmValues = sessions.map(s => s.metrics?.wpm || s.wpm || 0)
        const bestWpm = Math.max(...wpmValues)
        const avgWpm = Math.round(
          wpmValues.reduce((sum, v) => sum + v, 0) / totalSessions
        )
        const avgAccuracy = Math.round(
          sessions.reduce((sum, s) => sum + (s.metrics?.accuracy || s.accuracy || 0), 0) / totalSessions * 10
        ) / 10
        const totalTime = sessions.reduce((sum, s) => sum + (s.elapsed_time || s.elapsedTime || 0), 0)
        const totalChars = sessions.reduce((sum, s) => sum + (s.metrics?.totalChars || s.totalChars || 0), 0)

        // Aggregate error map across all sessions
        const errorsByKey = {}
        sessions.forEach(session => {
          const errMap = session.error_map || session.errorMap || {}
          Object.entries(errMap).forEach(([key, count]) => {
            errorsByKey[key] = (errorsByKey[key] || 0) + count
          })
        })

        return {
          totalSessions,
          bestWpm,
          avgWpm,
          avgAccuracy,
          totalTime,
          totalChars,
          errorsByKey,
        }
      },

      // Get error patterns across all sessions
      getErrorPatterns: () => {
        const sessions = get().sessions
        const errorMap = {}

        sessions.forEach(session => {
          const sessErrors = session.error_map || session.errorMap || {}
          Object.entries(sessErrors).forEach(([key, count]) => {
            errorMap[key] = (errorMap[key] || 0) + count
          })
        })

        return Object.entries(errorMap)
          .sort((a, b) => b[1] - a[1])
          .map(([key, count]) => ({ key, count }))
      },

      // Get WPM trend over time - returns fields matching Analytics page expectations
      getWpmTrend: (limit = 20) => {
        return get().sessions
          .slice(0, limit)
          .reverse()
          .map((session, index) => ({
            index: index + 1,
            avgWpm: session.metrics?.wpm || session.wpm || 0,
            avgAccuracy: session.metrics?.accuracy || session.accuracy || 0,
            date: session.savedAt || session.start_time || session.startTime || Date.now(),
          }))
      },
    }),
    {
      name: 'typomaster-sessions',
      partialize: (state) => ({
        sessions: state.sessions,
      }),
    }
  )
)
