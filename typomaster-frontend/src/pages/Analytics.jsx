/**
 * TypoMaster - Analytics Page
 * 
 * Dashboard with WPM trends, error analysis, session history,
 * streak display, and personal records.
 */

import { useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  TrendingUp, Target, Award, Clock, Zap,
  AlertTriangle, BarChart3, Activity, Flame, Star, Trophy,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { useSessionStore } from '../stores/sessionStore'
import { useStreakStore } from '../stores/streakStore'

export default function Analytics() {
  const { sessions, getAggregateStats } = useSessionStore()
  const { currentStreak, longestStreak } = useStreakStore()
  const stats = useMemo(() => getAggregateStats(), [sessions])

  const wpmTrend = useMemo(() => {
    return sessions.slice(-20).map((s, i) => ({
      session: i + 1,
      wpm: s.metrics?.wpm || s.wpm || 0,
      accuracy: s.metrics?.accuracy || s.accuracy || 0,
    }))
  }, [sessions])

  const errorData = useMemo(() => {
    const errorsByKey = stats.errorsByKey || {}
    return Object.entries(errorsByKey)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([key, count]) => ({ key: key.toUpperCase(), errors: count }))
  }, [stats])

  const statCards = [
    { label: 'Avg WPM', value: stats.avgWpm || 0, icon: Zap, color: 'text-primary-600' },
    { label: 'Best WPM', value: stats.bestWpm || 0, icon: Trophy, color: 'text-amber-500' },
    { label: 'Avg Accuracy', value: `${stats.avgAccuracy || 0}%`, icon: Target, color: 'text-emerald-600' },
    { label: 'Total Sessions', value: sessions.length, icon: Activity, color: 'text-blue-600' },
  ]

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-white border rounded-lg shadow-sm px-3 py-2 text-sm" style={{ borderColor: 'var(--border-light)' }}>
        <p className="text-dark-400 text-xs mb-1">Session {label}</p>
        {payload.map((p) => (
          <p key={p.dataKey} style={{ color: p.color }} className="font-mono font-medium">
            {p.dataKey === 'accuracy' ? `${p.value}%` : p.value} {p.dataKey.toUpperCase()}
          </p>
        ))}
      </div>
    )
  }

  if (sessions.length === 0) {
    return (
      <div className="max-w-5xl mx-auto">
        <h1 className="text-xl font-bold text-dark-900 tracking-tight mb-1">Analytics</h1>
        <p className="text-sm text-dark-400 mb-8">Track your typing progress</p>
        <div className="bg-white rounded-xl border p-12 text-center" style={{ borderColor: 'var(--border-light)' }}>
          <BarChart3 className="w-10 h-10 text-dark-200 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-dark-900 mb-1">No data yet</h3>
          <p className="text-sm text-dark-400">Complete a typing session to see your analytics</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-bold text-dark-900 tracking-tight">Analytics</h1>
        <p className="text-sm text-dark-400">Your typing performance over time</p>
      </div>

      {/* Streak + Records */}
      <div className="flex flex-wrap items-center gap-3 mb-5">
        {currentStreak > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 bg-orange-50 rounded-md border border-orange-100 text-sm text-orange-600">
            <Flame className="w-3.5 h-3.5" />
            <span className="font-medium">{currentStreak} day streak</span>
          </div>
        )}
        {longestStreak > 0 && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-sm text-dark-500" style={{ borderColor: 'var(--border-light)' }}>
            <Star className="w-3.5 h-3.5 text-amber-500" />
            <span>Longest: {longestStreak} days</span>
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-xl border p-4"
            style={{ borderColor: 'var(--border-light)' }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <card.icon className={`w-4 h-4 ${card.color}`} />
              <span className="text-xs text-dark-400 uppercase tracking-wider">{card.label}</span>
            </div>
            <div className={`text-2xl font-bold font-mono ${card.color}`}>{card.value}</div>
          </div>
        ))}
      </div>

      {/* WPM Trend Chart */}
      <div className="bg-white rounded-xl border p-5 mb-5" style={{ borderColor: 'var(--border-light)' }}>
        <h3 className="text-sm font-semibold text-dark-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-dark-400" />
          WPM Trend
        </h3>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={wpmTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(200,195,185,0.3)" />
              <XAxis dataKey="session" tick={{ fontSize: 11, fill: '#9C9690' }} />
              <YAxis tick={{ fontSize: 11, fill: '#9C9690' }} />
              <Tooltip content={customTooltip} />
              <Area type="monotone" dataKey="wpm" stroke="#E07A5F" fill="rgba(224,122,95,0.08)" strokeWidth={2} />
              <Area type="monotone" dataKey="accuracy" stroke="#5F8F54" fill="rgba(95,143,84,0.06)" strokeWidth={1.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Error Analysis */}
      {errorData.length > 0 && (
        <div className="bg-white rounded-xl border p-5 mb-5" style={{ borderColor: 'var(--border-light)' }}>
          <h3 className="text-sm font-semibold text-dark-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-dark-400" />
            Most Missed Keys
          </h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={errorData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(200,195,185,0.3)" />
                <XAxis dataKey="key" tick={{ fontSize: 11, fill: '#9C9690' }} />
                <YAxis tick={{ fontSize: 11, fill: '#9C9690' }} />
                <Tooltip content={customTooltip} />
                <Bar dataKey="errors" fill="#E07A5F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Sessions */}
      <div className="bg-white rounded-xl border p-5" style={{ borderColor: 'var(--border-light)' }}>
        <h3 className="text-sm font-semibold text-dark-900 mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-dark-400" />
          Recent Sessions
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-dark-400" style={{ borderColor: 'var(--border-light)' }}>
                <th className="pb-2 font-medium">Date</th>
                <th className="pb-2 font-medium">WPM</th>
                <th className="pb-2 font-medium">Accuracy</th>
                <th className="pb-2 font-medium">Errors</th>
              </tr>
            </thead>
            <tbody>
              {sessions.slice(-10).reverse().map((session, i) => (
                <tr
                  key={session.session_id || i}
                  className="border-b last:border-0"
                  style={{ borderColor: 'var(--border-light)' }}
                >
                  <td className="py-2.5 text-dark-500">
                    {new Date(session.savedAt || session.start_time || 0).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
                    })}
                  </td>
                  <td className="py-2.5 font-mono font-medium text-dark-800">{session.metrics?.wpm || session.wpm || 0}</td>
                  <td className="py-2.5 font-mono text-emerald-600">{session.metrics?.accuracy || session.accuracy || 0}%</td>
                  <td className="py-2.5 font-mono text-red-500">{session.metrics?.errors || session.errors || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
