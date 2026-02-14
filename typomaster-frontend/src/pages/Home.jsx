/**
 * TypoMaster - Home Page
 * 
 * Clean landing page with feature grid, stats bar, and CTA.
 */

import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Keyboard, BarChart3, Trophy, Zap, Target, ArrowRight, Brain, Play, Sparkles,
} from 'lucide-react'

const features = [
  { icon: Keyboard, title: 'Real-Time Practice', description: 'Type with instant feedback on accuracy, speed, and consistency.' },
  { icon: BarChart3, title: 'Detailed Analytics', description: 'Track your progress with charts, trends, and per-key error analysis.' },
  { icon: Brain, title: 'Weak Key Drills', description: 'Targeted practice sessions for your most problematic keys.' },
  { icon: Trophy, title: 'Global Leaderboard', description: 'Compete for the top spot on global rankings.' },
  { icon: Play, title: 'Session Replay', description: 'Replay past sessions to study your typing patterns.' },
  { icon: Target, title: 'Accessibility First', description: 'Dyslexia-friendly fonts, high contrast, and customizable settings.' },
]

const stats = [
  { value: '200+', label: 'Practice Texts', icon: Keyboard },
  { value: '< 50ms', label: 'Input Latency', icon: Zap },
  { value: '100%', label: 'Free & Open', icon: Sparkles },
]

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto">
      {/* Hero Section */}
      <section className="text-center py-16 md:py-24">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="inline-flex items-center gap-2 px-3 py-1.5 text-dark-500 rounded-full text-sm border mb-8"
          style={{ borderColor: 'var(--border-light)', background: 'var(--bg-raised)' }}
        >
          <Zap className="w-3.5 h-3.5 text-dark-400" />
          Professional typing practice
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.3 }}
          className="text-4xl md:text-6xl font-bold text-dark-900 tracking-tight mb-5 leading-[1.1]"
        >
          Master your typing
          <br />
          <span style={{ color: 'var(--terracotta)' }}>speed & accuracy</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.3 }}
          className="text-lg text-dark-400 max-w-xl mx-auto mb-10 leading-relaxed"
        >
          Improve your typing with real-time analytics, targeted drills,
          and global leaderboards.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Link to="/practice" className="btn-primary text-base px-7 py-3">
            Start Practicing
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/analytics" className="btn-secondary text-base px-7 py-3">
            View Analytics
          </Link>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-3 gap-4 mb-16">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="text-center py-5 px-4 bg-white rounded-xl border"
            style={{ borderColor: 'var(--border-light)' }}
          >
            <stat.icon className="w-5 h-5 text-dark-300 mx-auto mb-2" />
            <div className="text-2xl font-bold text-dark-900 font-mono">{stat.value}</div>
            <div className="text-sm text-dark-400 mt-0.5">{stat.label}</div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="mb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-dark-900 mb-2">
            Everything you need
          </h2>
          <p className="text-dark-400">A complete toolkit for typing improvement</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="accent-card bg-white rounded-xl border p-5 hover:shadow-sm transition-shadow duration-150"
              style={{ borderColor: 'var(--border-light)' }}
            >
              <feature.icon className="w-5 h-5 text-dark-400 mb-3" />
              <h3 className="text-base font-semibold text-dark-900 mb-1.5">{feature.title}</h3>
              <p className="text-dark-400 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section
        className="text-center py-12 mb-8 rounded-xl border"
        style={{ borderColor: 'var(--border-light)', background: 'var(--bg-raised)' }}
      >
        <Trophy className="w-8 h-8 text-amber-500 mx-auto mb-4" />
        <h2 className="text-xl md:text-2xl font-bold text-dark-900 mb-2">Ready to improve?</h2>
        <p className="text-dark-400 mb-6 max-w-md mx-auto text-sm">
          Start a practice session and see your progress in real-time.
        </p>
        <Link to="/practice" className="btn-primary px-7 py-3 inline-flex items-center gap-2">
          Get Started <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  )
}
