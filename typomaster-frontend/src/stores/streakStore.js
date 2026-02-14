/**
 * TypoMaster - Streak & Achievement Store
 * 
 * Manages daily streaks, personal records, badges, and daily challenges.
 * Persisted to localStorage via Zustand middleware.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Badge definitions
export const BADGES = [
    {
        id: 'speed_demon',
        name: 'Speed Demon',
        emoji: '⚡',
        description: 'Achieve over 100 WPM',
        color: 'text-yellow-500',
        bg: 'bg-yellow-50',
        border: 'border-yellow-200',
        check: (stats) => stats.bestWpm >= 100,
    },
    {
        id: 'perfectionist',
        name: 'Perfectionist',
        emoji: '💯',
        description: '100% accuracy in a test',
        color: 'text-emerald-500',
        bg: 'bg-emerald-50',
        border: 'border-emerald-200',
        check: (stats) => stats.bestAccuracy >= 100,
    },
    {
        id: 'night_owl',
        name: 'Night Owl',
        emoji: '🦉',
        description: 'Practice past midnight',
        color: 'text-indigo-500',
        bg: 'bg-indigo-50',
        border: 'border-indigo-200',
        check: (stats) => stats.practicedPastMidnight,
    },
    {
        id: 'marathon_runner',
        name: 'Marathon Runner',
        emoji: '🏃',
        description: 'Complete 50+ tests',
        color: 'text-orange-500',
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        check: (stats) => stats.totalTests >= 50,
    },
    {
        id: 'consistent',
        name: 'Consistent',
        emoji: '💎',
        description: '30-day practice streak',
        color: 'text-cyan-500',
        bg: 'bg-cyan-50',
        border: 'border-cyan-200',
        check: (stats) => stats.longestStreak >= 30,
    },
    {
        id: 'first_steps',
        name: 'First Steps',
        emoji: '👶',
        description: 'Complete your first test',
        color: 'text-pink-500',
        bg: 'bg-pink-50',
        border: 'border-pink-200',
        check: (stats) => stats.totalTests >= 1,
    },
    {
        id: 'streak_starter',
        name: 'Streak Starter',
        emoji: '🔥',
        description: '3-day practice streak',
        color: 'text-red-500',
        bg: 'bg-red-50',
        border: 'border-red-200',
        check: (stats) => stats.longestStreak >= 3,
    },
    {
        id: 'week_warrior',
        name: 'Week Warrior',
        emoji: '⚔️',
        description: '7-day practice streak',
        color: 'text-violet-500',
        bg: 'bg-violet-50',
        border: 'border-violet-200',
        check: (stats) => stats.longestStreak >= 7,
    },
]

// Deterministic daily challenge text using date seed
function getDailyTextSeed() {
    const today = new Date()
    return today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()
}

// Simple seeded pseudo-random generator
function seededRandom(seed) {
    let s = seed
    return () => {
        s = (s * 16807 + 0) % 2147483647
        return s / 2147483647
    }
}

const dailyChallengeTexts = [
    "The mountains rose majestically against the pale morning sky, their peaks dusted with fresh snow that sparkled like diamonds in the first light of dawn.",
    "Every great achievement begins with the decision to try something new, to push beyond comfortable boundaries and explore the vast unknown that awaits.",
    "Code is poetry written in logic, where every function tells a story and every variable holds a piece of the puzzle that forms the bigger picture.",
    "In the garden of knowledge, curiosity is the water that nourishes growth. Without questions, there can be no discovery, no innovation, no progress.",
    "The rhythm of typing keys echoes through the quiet room, each keystroke a small step forward on the path to mastery and digital fluency.",
    "Stars scattered across the midnight canvas like scattered seeds of light, each one a sun in its own right, burning with ancient fire.",
    "Music flows through the air like liquid sunlight, touching everything it reaches and transforming ordinary moments into extraordinary memories that last.",
    "The ocean whispers secrets to the shore with every wave, carrying stories from distant lands and depositing them gently on the sandy beach.",
    "Technology bridges the gap between imagination and reality, turning abstract ideas into tangible tools that reshape the way we interact with the world.",
    "A single act of kindness creates a ripple effect that extends far beyond its point of origin, touching lives in ways we may never know.",
    "The library stood as a monument to human curiosity, its shelves overflowing with the accumulated wisdom of countless generations of thinkers and dreamers.",
    "Rain drummed softly against the windowpane, creating a soothing melody that blended perfectly with the warm glow of the reading lamp beside the desk.",
    "Practice does not make perfect; perfect practice makes perfect. The quality of each repetition matters more than the sheer number of attempts.",
    "The city never truly sleeps, its heartbeat visible in the steady flow of traffic lights changing from green to amber to red throughout the night.",
    "Every expert was once a beginner who refused to give up. Persistence is the bridge between where you are now and where you want to be.",
    "Autumn leaves danced through the crisp morning air, painting the ground in shades of gold, crimson, and amber beneath the ancient oak trees.",
    "The best ideas often emerge from the intersection of different disciplines, where diverse perspectives collide and create something entirely new and unexpected.",
    "Sunlight streamed through the stained glass windows, casting rainbow patterns across the stone floor of the centuries-old cathedral, illuminating the dust motes.",
    "Writing code is like building a bridge: you need a solid foundation, careful planning, and attention to every detail to create something that lasts.",
    "The human mind is capable of extraordinary feats when focused with intention and purpose. Concentration is the lens that focuses scattered light into a laser.",
    "Spring arrived quietly, announcing itself with the first crocus pushing through the frozen ground and the distant song of returning migratory birds.",
    "Innovation thrives in environments where failure is seen not as a setback but as a stepping stone, a necessary part of the creative process.",
    "The old clocktower chimed midnight, its deep resonant tone echoing across the sleeping town and marking the passage of another day into memory.",
    "Good design is invisible; it works so seamlessly that users never notice the thousands of decisions that went into creating the perfect experience.",
    "The forest canopy filtered the afternoon sunlight into dappled patterns on the mossy ground below, creating a natural cathedral of green and gold.",
    "Learning a new skill requires patience, dedication, and the willingness to embrace discomfort as a sign of growth rather than a reason to quit.",
    "The constellation Orion stood vigilant in the winter sky, its familiar pattern a comforting constant in a universe of perpetual change and motion.",
    "Architecture tells the story of civilization, each building a chapter in the ongoing narrative of human aspiration, creativity, and engineering prowess.",
    "The aroma of freshly brewed coffee filled the morning kitchen, mingling with the scent of warm toast and the promise of a productive day ahead.",
    "Digital transformation is not just about technology; it is about reimagining how organizations create value and deliver experiences in an interconnected world.",
]

function getTodayString() {
    const d = new Date()
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const useStreakStore = create(
    persist(
        (set, get) => ({
            // Daily streak
            currentStreak: 0,
            longestStreak: 0,
            lastPracticeDate: null,

            // Personal records
            bestWpm: 0,
            bestAccuracy: 0,
            bestConsistency: 0,

            // Stats
            totalTests: 0,
            practicedPastMidnight: false,

            // Earned badge IDs
            earnedBadges: [],

            // Daily challenge
            dailyChallengeCompleted: false,
            dailyChallengeDate: null,
            dailyChallengeWpm: 0,
            yesterdaysChallengeWpm: 0,

            /**
             * Record a completed session. Call this after each test.
             * Returns { newRecords: { wpm, accuracy, consistency }, newBadges: [...] }
             */
            recordSession: (metrics) => {
                const state = get()
                const today = getTodayString()
                const hour = new Date().getHours()

                // --- Streak calculation ---
                let newStreak = state.currentStreak
                if (state.lastPracticeDate !== today) {
                    // Check if yesterday
                    const yesterday = new Date()
                    yesterday.setDate(yesterday.getDate() - 1)
                    const yesterdayStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`

                    if (state.lastPracticeDate === yesterdayStr) {
                        newStreak = state.currentStreak + 1
                    } else if (state.lastPracticeDate === null) {
                        newStreak = 1
                    } else {
                        newStreak = 1 // Streak broken
                    }
                }

                const newLongest = Math.max(state.longestStreak, newStreak)

                // --- Personal records ---
                const wpm = metrics?.wpm || 0
                const accuracy = metrics?.accuracy || 0
                const consistency = metrics?.consistency || 0

                const newRecords = {
                    wpm: wpm > state.bestWpm,
                    accuracy: accuracy > state.bestAccuracy,
                    consistency: consistency > state.bestConsistency && consistency > 0,
                }

                const newBestWpm = Math.max(state.bestWpm, wpm)
                const newBestAccuracy = Math.max(state.bestAccuracy, accuracy)
                const newBestConsistency = Math.max(state.bestConsistency, consistency)

                // --- Midnight check ---
                const midnight = hour >= 0 && hour < 5

                // --- Badge check ---
                const statsForBadges = {
                    bestWpm: newBestWpm,
                    bestAccuracy: newBestAccuracy,
                    totalTests: state.totalTests + 1,
                    longestStreak: newLongest,
                    practicedPastMidnight: state.practicedPastMidnight || midnight,
                }

                const newlyEarned = BADGES
                    .filter(b => !state.earnedBadges.includes(b.id) && b.check(statsForBadges))
                    .map(b => b.id)

                set({
                    currentStreak: newStreak,
                    longestStreak: newLongest,
                    lastPracticeDate: today,
                    bestWpm: newBestWpm,
                    bestAccuracy: newBestAccuracy,
                    bestConsistency: newBestConsistency,
                    totalTests: state.totalTests + 1,
                    practicedPastMidnight: state.practicedPastMidnight || midnight,
                    earnedBadges: [...state.earnedBadges, ...newlyEarned],
                })

                return { newRecords, newBadges: newlyEarned }
            },

            /**
             * Get today's daily challenge text (deterministic per day)
             */
            getDailyChallengeText: () => {
                const seed = getDailyTextSeed()
                const rng = seededRandom(seed)
                const index = Math.floor(rng() * dailyChallengeTexts.length)
                return dailyChallengeTexts[index]
            },

            /**
             * Record daily challenge completion
             */
            completeDailyChallenge: (wpm) => {
                const state = get()
                const today = getTodayString()

                set({
                    dailyChallengeCompleted: true,
                    dailyChallengeDate: today,
                    dailyChallengeWpm: wpm,
                    yesterdaysChallengeWpm: state.dailyChallengeDate !== today
                        ? state.dailyChallengeWpm
                        : state.yesterdaysChallengeWpm,
                })
            },

            /**
             * Check if daily challenge is already completed today
             */
            isDailyChallengeCompleted: () => {
                const state = get()
                return state.dailyChallengeDate === getTodayString() && state.dailyChallengeCompleted
            },

            /**
             * Get all badges with earned status
             */
            getBadges: () => {
                const state = get()
                return BADGES.map(badge => ({
                    ...badge,
                    earned: state.earnedBadges.includes(badge.id),
                }))
            },

            /**
             * Get streak milestone info
             */
            getStreakMilestone: () => {
                const streak = get().currentStreak
                if (streak >= 30) return { emoji: '💎', label: 'Diamond' }
                if (streak >= 7) return { emoji: '⚡', label: 'Lightning' }
                if (streak >= 3) return { emoji: '🔥', label: 'Fire' }
                return { emoji: '🔥', label: 'Flame' }
            },
        }),
        {
            name: 'typomaster-streak',
            partialize: (state) => ({
                currentStreak: state.currentStreak,
                longestStreak: state.longestStreak,
                lastPracticeDate: state.lastPracticeDate,
                bestWpm: state.bestWpm,
                bestAccuracy: state.bestAccuracy,
                bestConsistency: state.bestConsistency,
                totalTests: state.totalTests,
                practicedPastMidnight: state.practicedPastMidnight,
                earnedBadges: state.earnedBadges,
                dailyChallengeCompleted: state.dailyChallengeCompleted,
                dailyChallengeDate: state.dailyChallengeDate,
                dailyChallengeWpm: state.dailyChallengeWpm,
                yesterdaysChallengeWpm: state.yesterdaysChallengeWpm,
            }),
        }
    )
)
