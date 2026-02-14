/**
 * TypoMaster - Navigation Bar
 * 
 * Clean navigation with warm accents, streak counter,
 * active page indicator, and responsive mobile menu.
 */

import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Keyboard, BarChart3, Settings, Target, Play, Trophy, Info, Menu, X,
} from 'lucide-react'
import { useStreakStore } from '../../stores/streakStore'

const navItems = [
  { path: '/practice', label: 'Practice', icon: Keyboard },
  { path: '/ai-drill', label: 'Weak Keys', icon: Target },
  { path: '/analytics', label: 'Analytics', icon: BarChart3 },
  { path: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { path: '/replay', label: 'Replay', icon: Play },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/about', label: 'About', icon: Info },
]

export default function Navbar() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const currentStreak = useStreakStore(s => s.currentStreak)

  return (
    <nav
      className="sticky top-0 z-50 border-b"
      style={{
        background: 'rgba(250, 250, 248, 0.92)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderColor: 'var(--border-light)',
      }}
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo + Streak */}
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'var(--terracotta)' }}
              >
                <Keyboard className="w-4 h-4 text-white" />
              </div>
              <span className="text-base font-semibold text-dark-800 tracking-tight">
                TypoMaster
              </span>
            </Link>

            {currentStreak > 0 && (
              <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-50 rounded-md border border-orange-100 text-xs font-medium text-orange-600">
                <span>🔥</span>
                <span>{currentStreak}</span>
              </div>
            )}
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-0.5">
            {navItems.map(({ path, label, icon: Icon }) => {
              const isActive = location.pathname === path
              return (
                <Link
                  key={path}
                  to={path}
                  className={`relative px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-sm transition-colors duration-150 ${isActive
                      ? 'text-dark-900 font-medium'
                      : 'text-dark-400 hover:text-dark-700'
                    }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="navbar-indicator"
                      className="absolute inset-0 rounded-lg"
                      style={{ background: 'rgba(224, 122, 95, 0.08)' }}
                      transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }}
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">{label}</span>
                </Link>
              )
            })}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-dark-400 hover:text-dark-600 hover:bg-dark-100/30 transition-colors"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="lg:hidden overflow-hidden border-t"
            style={{ borderColor: 'var(--border-light)', background: 'rgba(250, 250, 248, 0.97)' }}
          >
            <div className="px-4 py-2 space-y-0.5">
              {navItems.map(({ path, label, icon: Icon }) => {
                const isActive = location.pathname === path
                return (
                  <Link
                    key={path}
                    to={path}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${isActive
                        ? 'text-dark-900 font-medium bg-dark-100/30'
                        : 'text-dark-500 hover:text-dark-700 hover:bg-dark-100/20'
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  )
}
