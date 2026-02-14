/**
 * TypoMaster - Replay Page
 * 
 * Browse and replay past typing sessions.
 */

import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Play, Search, Clock, Zap, Target, ArrowRight, RotateCcw, Keyboard } from 'lucide-react'
import { useSessionStore } from '../stores/sessionStore'
import clsx from 'clsx'

const sortOptions = [
  { value: 'recent', label: 'Recent' },
  { value: 'fastest', label: 'Fastest' },
  { value: 'accurate', label: 'Most Accurate' },
]

export default function Replay() {
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('recent')
  const [selectedSession, setSelectedSession] = useState(null)
  const { sessions } = useSessionStore()

  const filteredSessions = useMemo(() => {
    let list = [...sessions]

    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(s =>
        (s.text && s.text.toLowerCase().includes(q)) ||
        (s.category && s.category.toLowerCase().includes(q))
      )
    }

    if (sortBy === 'recent') {
      list.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0))
    } else if (sortBy === 'fastest') {
      list.sort((a, b) => (b.metrics?.wpm || b.wpm || 0) - (a.metrics?.wpm || a.wpm || 0))
    } else {
      list.sort((a, b) => (b.metrics?.accuracy || b.accuracy || 0) - (a.metrics?.accuracy || a.accuracy || 0))
    }

    return list
  }, [sessions, search, sortBy])

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-dark-900 tracking-tight flex items-center gap-2">
          <Play className="w-5 h-5 text-dark-400" />
          Session Replay
        </h1>
        <p className="text-sm text-dark-400">Review your past typing sessions</p>
      </div>

      {/* Search + Sort */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-300" />
          <input
            type="text"
            placeholder="Search sessions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-9"
          />
        </div>

        <div className="flex rounded-lg border overflow-hidden shrink-0" style={{ borderColor: 'var(--border-light)' }}>
          {sortOptions.map(({ value, label }) => (
            <button
              key={value}
              onClick={() => setSortBy(value)}
              className={clsx(
                'px-3 py-2 text-sm transition-colors duration-150',
                sortBy === value
                  ? 'bg-dark-900 text-white'
                  : 'bg-white text-dark-500 hover:text-dark-700'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Session List */}
      {filteredSessions.length === 0 ? (
        <div className="bg-white rounded-xl border p-12 text-center" style={{ borderColor: 'var(--border-light)' }}>
          <Play className="w-10 h-10 text-dark-200 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-dark-900 mb-1">
            {sessions.length === 0 ? 'No sessions yet' : 'No matching sessions'}
          </h3>
          <p className="text-sm text-dark-400 mb-4">
            {sessions.length === 0 ? 'Complete a practice session to see it here' : 'Try adjusting your search'}
          </p>
          {sessions.length === 0 && (
            <Link to="/practice" className="btn-primary inline-flex items-center gap-2 px-5 py-2">
              Start Practicing <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-light)' }}>
          {filteredSessions.map((session, i) => {
            const wpm = session.metrics?.wpm || session.wpm || 0
            const accuracy = session.metrics?.accuracy || session.accuracy || 0
            const date = session.savedAt || session.start_time || 0

            return (
              <button
                key={session.session_id || i}
                onClick={() => setSelectedSession(session)}
                className="w-full text-left px-4 py-3 flex items-center gap-4 border-b last:border-0 hover:bg-dark-50/20 transition-colors duration-100"
                style={{ borderColor: 'var(--border-light)' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-dark-400 truncate">
                    {session.text ? session.text.slice(0, 60) + '...' : 'Typing session'}
                  </div>
                  <div className="text-xs text-dark-300 mt-0.5">
                    {new Date(date).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 text-sm">
                  <div className="text-right">
                    <span className="font-mono font-semibold text-dark-800">{wpm}</span>
                    <span className="text-dark-400 ml-1">wpm</span>
                  </div>
                  <div className="text-right">
                    <span className="font-mono text-emerald-600">{accuracy}%</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-dark-300" />
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
