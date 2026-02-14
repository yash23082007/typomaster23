/**
 * TypoMaster - Leaderboard Page
 * 
 * Global leaderboard with time filters and ranked entries.
 */

import { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    Trophy, Users, Zap, Target, Clock, Medal,
    ChevronUp, ChevronDown, TrendingUp,
} from 'lucide-react'
import { useSessionStore } from '../stores/sessionStore'

const timeFilters = [
    { value: 'all', label: 'All Time' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
]

const generateLeaderboard = (sessions, filter) => {
    const now = Date.now()
    const filtered = sessions.filter(s => {
        const timestamp = s.savedAt || s.start_time || s.startTime || 0
        if (filter === 'week') return now - timestamp < 7 * 24 * 60 * 60 * 1000
        if (filter === 'month') return now - timestamp < 30 * 24 * 60 * 60 * 1000
        return true
    })

    const byWpm = filtered.sort((a, b) => (b.metrics?.wpm || b.wpm || 0) - (a.metrics?.wpm || a.wpm || 0))
    const seen = new Set()

    return byWpm.filter(s => {
        const key = `${s.metrics?.wpm || s.wpm}-${s.metrics?.accuracy || s.accuracy}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
    }).slice(0, 20).map((s, i) => ({
        rank: i + 1,
        wpm: s.metrics?.wpm || s.wpm || 0,
        accuracy: s.metrics?.accuracy || s.accuracy || 0,
        date: s.savedAt || s.start_time || s.startTime || 0,
        duration: s.metrics?.duration || s.duration || 0,
        isYou: true,
    }))
}

const getMedalEmoji = (rank) => {
    if (rank === 1) return '🥇'
    if (rank === 2) return '🥈'
    if (rank === 3) return '🥉'
    return null
}

export default function Leaderboard() {
    const [timeFilter, setTimeFilter] = useState('all')
    const { sessions } = useSessionStore()

    const entries = useMemo(() => generateLeaderboard(sessions, timeFilter), [sessions, timeFilter])

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-xl font-bold text-dark-900 tracking-tight flex items-center gap-2">
                        <Trophy className="w-5 h-5 text-amber-500" />
                        Leaderboard
                    </h1>
                    <p className="text-sm text-dark-400">Your best performances ranked</p>
                </div>

                {/* Time Filter */}
                <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border-light)' }}>
                    {timeFilters.map(({ value, label }) => (
                        <button
                            key={value}
                            onClick={() => setTimeFilter(value)}
                            className={`px-3 py-1.5 text-sm transition-colors duration-150 ${timeFilter === value
                                    ? 'bg-dark-900 text-white'
                                    : 'bg-white text-dark-500 hover:text-dark-700'
                                }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Summary */}
            {entries.length > 0 && (
                <div className="grid grid-cols-3 gap-3 mb-6">
                    <div className="bg-white rounded-xl border p-4 text-center" style={{ borderColor: 'var(--border-light)' }}>
                        <div className="text-2xl font-bold font-mono" style={{ color: 'var(--terracotta)' }}>
                            {entries[0]?.wpm || 0}
                        </div>
                        <div className="text-xs text-dark-400 mt-0.5">Top WPM</div>
                    </div>
                    <div className="bg-white rounded-xl border p-4 text-center" style={{ borderColor: 'var(--border-light)' }}>
                        <div className="text-2xl font-bold font-mono text-emerald-600">
                            {entries[0]?.accuracy || 0}%
                        </div>
                        <div className="text-xs text-dark-400 mt-0.5">Best Accuracy</div>
                    </div>
                    <div className="bg-white rounded-xl border p-4 text-center" style={{ borderColor: 'var(--border-light)' }}>
                        <div className="text-2xl font-bold font-mono text-dark-800">{entries.length}</div>
                        <div className="text-xs text-dark-400 mt-0.5">Total Entries</div>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-xl border overflow-hidden" style={{ borderColor: 'var(--border-light)' }}>
                {entries.length === 0 ? (
                    <div className="text-center py-12">
                        <Trophy className="w-10 h-10 text-dark-200 mx-auto mb-3" />
                        <h3 className="text-base font-semibold text-dark-900 mb-1">No entries yet</h3>
                        <p className="text-sm text-dark-400">Complete sessions to populate the leaderboard</p>
                    </div>
                ) : (
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b text-left text-dark-400 bg-dark-50/30" style={{ borderColor: 'var(--border-light)' }}>
                                <th className="px-4 py-3 font-medium w-16">#</th>
                                <th className="px-4 py-3 font-medium">WPM</th>
                                <th className="px-4 py-3 font-medium">Accuracy</th>
                                <th className="px-4 py-3 font-medium hidden md:table-cell">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((entry) => (
                                <tr
                                    key={entry.rank}
                                    className="border-b last:border-0 hover:bg-dark-50/20 transition-colors duration-100"
                                    style={{ borderColor: 'var(--border-light)' }}
                                >
                                    <td className="px-4 py-3 font-medium text-dark-500">
                                        {getMedalEmoji(entry.rank) || entry.rank}
                                    </td>
                                    <td className="px-4 py-3 font-mono font-semibold text-dark-900">{entry.wpm}</td>
                                    <td className="px-4 py-3 font-mono text-emerald-600">{entry.accuracy}%</td>
                                    <td className="px-4 py-3 text-dark-400 hidden md:table-cell">
                                        {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
