/**
 * TypoMaster - About Page
 * 
 * Info, features, how-it-works, and credits.
 */

import { Link } from 'react-router-dom'
import {
    Keyboard, BarChart3, Brain, Trophy, Play, Target, Shield,
    Github, Linkedin, Instagram, Mail, ArrowRight, Heart,
} from 'lucide-react'

const features = [
    { icon: Keyboard, title: 'Real-Time Typing', description: 'Instant character-by-character feedback as you type.' },
    { icon: BarChart3, title: 'Analytics Dashboard', description: 'WPM trends, accuracy charts, and error heatmaps.' },
    { icon: Brain, title: 'Smart Drills', description: 'Targeted practice for your weakest keys.' },
    { icon: Trophy, title: 'Leaderboard', description: 'Track your personal bests over time.' },
    { icon: Play, title: 'Session Replay', description: 'Review past sessions keystroke by keystroke.' },
    { icon: Target, title: 'Accessibility', description: 'Dyslexia mode, high contrast, and customizable fonts.' },
]

const steps = [
    { step: '01', title: 'Choose your mode', description: 'Pick a category and duration, or try the daily challenge.' },
    { step: '02', title: 'Start typing', description: 'Type the displayed text. Get real-time feedback on every keystroke.' },
    { step: '03', title: 'Review results', description: 'See your WPM, accuracy, and which keys need practice.' },
]

const techStack = ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Zustand', 'Recharts']

export default function About() {
    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="text-center mb-10">
                <Keyboard className="w-8 h-8 mx-auto mb-3 text-dark-400" />
                <h1 className="text-2xl md:text-3xl font-bold text-dark-900 tracking-tight mb-2">
                    About TypoMaster
                </h1>
                <p className="text-dark-400 max-w-lg mx-auto">
                    A free, open-source typing practice platform built for anyone who wants to type faster and more accurately.
                </p>
            </div>

            {/* Features */}
            <div className="mb-10">
                <h2 className="text-lg font-semibold text-dark-900 mb-4">Features</h2>
                <div className="grid md:grid-cols-2 gap-3">
                    {features.map((f) => (
                        <div
                            key={f.title}
                            className="bg-white rounded-xl border p-4 flex items-start gap-3"
                            style={{ borderColor: 'var(--border-light)' }}
                        >
                            <f.icon className="w-4 h-4 text-dark-400 mt-0.5 shrink-0" />
                            <div>
                                <h3 className="text-sm font-semibold text-dark-900 mb-0.5">{f.title}</h3>
                                <p className="text-xs text-dark-400 leading-relaxed">{f.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* How It Works */}
            <div className="mb-10">
                <h2 className="text-lg font-semibold text-dark-900 mb-4">How it works</h2>
                <div className="space-y-3">
                    {steps.map((s) => (
                        <div
                            key={s.step}
                            className="bg-white rounded-xl border p-4 flex items-start gap-4"
                            style={{ borderColor: 'var(--border-light)' }}
                        >
                            <span className="text-xs font-bold text-dark-300 font-mono w-6 shrink-0">{s.step}</span>
                            <div>
                                <h3 className="text-sm font-semibold text-dark-900 mb-0.5">{s.title}</h3>
                                <p className="text-xs text-dark-400">{s.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Privacy */}
            <div
                className="bg-white rounded-xl border p-5 mb-10"
                style={{ borderColor: 'var(--border-light)' }}
            >
                <div className="flex items-start gap-3">
                    <Shield className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                        <h3 className="text-sm font-semibold text-dark-900 mb-1">Privacy first</h3>
                        <p className="text-xs text-dark-400 leading-relaxed">
                            All your data stays on your device. No accounts, no tracking, no server uploads. Your typing history never leaves your browser.
                        </p>
                    </div>
                </div>
            </div>

            {/* Tech Stack */}
            <div className="mb-10">
                <h2 className="text-lg font-semibold text-dark-900 mb-3">Built with</h2>
                <div className="flex flex-wrap gap-2">
                    {techStack.map((tech) => (
                        <span
                            key={tech}
                            className="px-3 py-1 text-xs font-medium text-dark-500 bg-white border rounded-md"
                            style={{ borderColor: 'var(--border-light)' }}
                        >
                            {tech}
                        </span>
                    ))}
                </div>
            </div>

            {/* CTA */}
            <div className="text-center py-8">
                <Link to="/practice" className="btn-primary px-6 py-2.5 inline-flex items-center gap-2">
                    Start Typing <ArrowRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    )
}
