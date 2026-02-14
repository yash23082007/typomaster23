/**
 * TypoMaster - Live Stats
 * 
 * Real-time display of WPM, accuracy, errors, and consistency.
 */

import { Zap, Target, AlertTriangle, Activity } from 'lucide-react'
import { useTypingMetrics } from '../../stores/typingStore'

export default function LiveStats() {
  const metrics = useTypingMetrics()

  const stats = [
    { label: 'WPM', value: metrics.wpm, icon: Zap, color: 'text-primary-600' },
    { label: 'Accuracy', value: `${metrics.accuracy}%`, icon: Target, color: 'text-emerald-600' },
    { label: 'Errors', value: metrics.errors, icon: AlertTriangle, color: 'text-red-500' },
    { label: 'Consistency', value: `${metrics.consistency || 0}%`, icon: Activity, color: 'text-blue-600' },
  ]

  return (
    <>
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-xl border p-3 flex items-center gap-3"
          style={{ borderColor: 'var(--border-light)' }}
        >
          <stat.icon className={`w-4 h-4 ${stat.color} shrink-0`} />
          <div>
            <div className={`text-lg font-bold font-mono ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-dark-400">{stat.label}</div>
          </div>
        </div>
      ))}
    </>
  )
}
