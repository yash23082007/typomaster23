/**
 * TypoMaster - Accessibility Store
 * 
 * Manages accessibility settings for inclusive typing experience.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAccessibilityStore = create(
  persist(
    (set, get) => ({
      // Visual settings
      dyslexiaMode: false,
      highContrast: false,
      fontSize: 'normal', // 'sm', 'md', 'lg', 'xl'  OR  'small', 'normal', 'large', 'xlarge'
      lineHeight: 'normal', // 'compact', 'normal', 'relaxed', 'loose'

      // Cursor style
      cursorStyle: 'line', // 'line', 'block', 'underline'

      // Audio settings
      soundEnabled: false,
      soundVolume: 0.5,
      keyClickSound: true,
      errorSound: true,
      completionSound: true,

      // Keyboard settings
      showKeyboard: true,
      keyboardSize: 'normal', // 'small', 'normal', 'large'

      // Theme
      theme: 'light', // 'dark', 'light', 'system'

      // Animation settings
      reducedMotion: false,

      // === Toggle Functions (used by Settings page) ===

      // Dyslexia mode - supports both toggle and set patterns
      toggleDyslexiaMode: () => {
        set(state => ({ dyslexiaMode: !state.dyslexiaMode }))
      },
      setDyslexiaMode: (value) => {
        set({ dyslexiaMode: value })
      },

      // High contrast
      toggleHighContrast: () => {
        set(state => ({ highContrast: !state.highContrast }))
      },
      setHighContrast: (value) => {
        set({ highContrast: value })
      },

      // Font size
      setFontSize: (size) => {
        set({ fontSize: size })
      },

      // Line height
      setLineHeight: (height) => {
        set({ lineHeight: height })
      },

      // Cursor style
      setCursorStyle: (style) => {
        set({ cursorStyle: style })
      },

      // Sound toggle - supports both toggle and set patterns
      toggleSound: () => {
        set(state => ({ soundEnabled: !state.soundEnabled }))
      },
      setSoundEnabled: (value) => {
        set({ soundEnabled: value })
      },

      // Sound volume
      setSoundVolume: (volume) => {
        set({ soundVolume: Math.max(0, Math.min(1, volume)) })
      },

      // Toggle individual sounds
      toggleKeyClickSound: () => {
        set(state => ({ keyClickSound: !state.keyClickSound }))
      },

      toggleErrorSound: () => {
        set(state => ({ errorSound: !state.errorSound }))
      },

      toggleCompletionSound: () => {
        set(state => ({ completionSound: !state.completionSound }))
      },

      // Keyboard visibility
      toggleKeyboard: () => {
        set(state => ({ showKeyboard: !state.showKeyboard }))
      },

      // Keyboard size
      setKeyboardSize: (size) => {
        set({ keyboardSize: size })
      },

      // Reduced Motion - supports both toggle and set patterns
      toggleReducedMotion: () => {
        set(state => ({ reducedMotion: !state.reducedMotion }))
      },
      setReducedMotion: (value) => {
        set({ reducedMotion: value })
      },

      // Theme
      setTheme: (theme) => {
        set({ theme })
        if (theme === 'light') {
          document.documentElement.classList.remove('dark')
        } else {
          document.documentElement.classList.add('dark')
        }
      },

      // Get font size class
      getFontSizeClass: () => {
        const sizes = {
          sm: 'text-lg', small: 'text-lg',
          md: 'text-2xl', normal: 'text-2xl',
          lg: 'text-3xl', large: 'text-3xl',
          xl: 'text-4xl', xlarge: 'text-4xl',
        }
        return sizes[get().fontSize] || sizes.normal
      },

      // Get line height class
      getLineHeightClass: () => {
        const heights = {
          compact: 'leading-tight',
          normal: 'leading-relaxed',
          relaxed: 'leading-relaxed',
          loose: 'leading-loose',
        }
        return heights[get().lineHeight] || heights.normal
      },

      // Play sound effect
      playSound: (type) => {
        const state = get()
        if (!state.soundEnabled) return

        if (type === 'keyClick' && !state.keyClickSound) return
        if (type === 'keyError' && !state.errorSound) return
        if (type === 'error' && !state.errorSound) return
        if (type === 'completion' && !state.completionSound) return

        // Use Web Audio API for low-latency sound
        try {
          const audioCtx = new (window.AudioContext || window.webkitAudioContext)()
          const oscillator = audioCtx.createOscillator()
          const gainNode = audioCtx.createGain()

          oscillator.connect(gainNode)
          gainNode.connect(audioCtx.destination)

          gainNode.gain.value = state.soundVolume * 0.15

          if (type === 'keyClick') {
            oscillator.frequency.value = 800
            oscillator.type = 'sine'
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05)
            oscillator.start(audioCtx.currentTime)
            oscillator.stop(audioCtx.currentTime + 0.05)
          } else if (type === 'keyError' || type === 'error') {
            oscillator.frequency.value = 200
            oscillator.type = 'square'
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1)
            oscillator.start(audioCtx.currentTime)
            oscillator.stop(audioCtx.currentTime + 0.1)
          } else if (type === 'completion') {
            oscillator.frequency.value = 523
            oscillator.type = 'sine'
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3)
            oscillator.start(audioCtx.currentTime)
            oscillator.stop(audioCtx.currentTime + 0.3)
          }
        } catch (e) {
          // Silently fail
        }
      },

      // Reset to defaults
      resetSettings: () => {
        set({
          dyslexiaMode: false,
          highContrast: false,
          fontSize: 'normal',
          lineHeight: 'normal',
          cursorStyle: 'line',
          soundEnabled: false,
          soundVolume: 0.5,
          keyClickSound: true,
          errorSound: true,
          completionSound: true,
          showKeyboard: true,
          keyboardSize: 'normal',
          theme: 'light',
          reducedMotion: false,
        })
      },
    }),
    {
      name: 'typomaster-accessibility',
    }
  )
)
