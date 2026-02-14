/**
 * TypoMaster - Settings Page
 * 
 * Clean settings interface with toggle switches and preference controls.
 */

import { Settings, Eye, Volume2, Type, Palette, Zap, Info } from 'lucide-react'
import { useAccessibilityStore } from '../stores/accessibilityStore'
import clsx from 'clsx'

export default function SettingsPage() {
  const {
    dyslexiaMode, setDyslexiaMode,
    highContrast, setHighContrast,
    soundEnabled, setSoundEnabled,
    fontSize, setFontSize,
    showKeyboardHeatmap, setShowKeyboardHeatmap,
    showLiveWpm, setShowLiveWpm,
    caretStyle, setCaretStyle,
    smoothCaret, setSmoothCaret,
  } = useAccessibilityStore()

  const toggles = [
    {
      section: 'Accessibility',
      icon: Eye,
      items: [
        { label: 'Dyslexia-friendly font', description: 'Uses OpenDyslexic for improved readability', value: dyslexiaMode, onChange: setDyslexiaMode },
        { label: 'High contrast mode', description: 'Increases color contrast for better visibility', value: highContrast, onChange: setHighContrast },
      ],
    },
    {
      section: 'Sound & Feedback',
      icon: Volume2,
      items: [
        { label: 'Keystroke sounds', description: 'Play audio feedback on keypress', value: soundEnabled, onChange: setSoundEnabled },
      ],
    },
    {
      section: 'Typing Display',
      icon: Type,
      items: [
        { label: 'Keyboard heatmap', description: 'Show error frequency on virtual keyboard', value: showKeyboardHeatmap, onChange: setShowKeyboardHeatmap },
        { label: 'Live WPM counter', description: 'Display real-time words per minute', value: showLiveWpm, onChange: setShowLiveWpm },
        { label: 'Smooth caret', description: 'Animate the caret position smoothly', value: smoothCaret, onChange: setSmoothCaret },
      ],
    },
  ]

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-bold text-dark-900 tracking-tight flex items-center gap-2">
          <Settings className="w-5 h-5 text-dark-400" />
          Settings
        </h1>
        <p className="text-sm text-dark-400">Customize your experience</p>
      </div>

      {/* Toggle Sections */}
      <div className="space-y-5">
        {toggles.map(({ section, icon: Icon, items }) => (
          <div
            key={section}
            className="bg-white rounded-xl border p-5"
            style={{ borderColor: 'var(--border-light)' }}
          >
            <h3 className="text-sm font-semibold text-dark-900 mb-4 flex items-center gap-2">
              <Icon className="w-4 h-4 text-dark-400" />
              {section}
            </h3>

            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-medium text-dark-800">{item.label}</div>
                    <div className="text-xs text-dark-400 mt-0.5">{item.description}</div>
                  </div>
                  <button
                    onClick={() => item.onChange(!item.value)}
                    className={clsx(
                      'relative w-10 h-6 rounded-full transition-colors duration-150',
                      item.value ? 'bg-emerald-500' : 'bg-dark-200'
                    )}
                  >
                    <div
                      className={clsx(
                        'absolute top-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform duration-150',
                        item.value ? 'translate-x-[18px]' : 'translate-x-0.5'
                      )}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Font Size */}
        <div className="bg-white rounded-xl border p-5" style={{ borderColor: 'var(--border-light)' }}>
          <h3 className="text-sm font-semibold text-dark-900 mb-4 flex items-center gap-2">
            <Palette className="w-4 h-4 text-dark-400" />
            Appearance
          </h3>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-dark-800 font-medium">Font size</span>
                <span className="text-dark-400 font-mono">{fontSize}px</span>
              </div>
              <input
                type="range"
                min="14"
                max="28"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-primary-600"
              />
            </div>

            <div>
              <div className="text-sm text-dark-800 font-medium mb-2">Caret style</div>
              <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border-light)' }}>
                {['line', 'block', 'underline'].map((style) => (
                  <button
                    key={style}
                    onClick={() => setCaretStyle(style)}
                    className={clsx(
                      'flex-1 px-3 py-1.5 text-sm capitalize transition-colors duration-150',
                      caretStyle === style
                        ? 'bg-dark-900 text-white'
                        : 'bg-white text-dark-500 hover:text-dark-700'
                    )}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Version Info */}
        <div className="text-center py-4 text-xs text-dark-300">
          <Info className="w-3.5 h-3.5 inline mr-1" />
          TypoMaster v1.0 · All data stored locally
        </div>
      </div>
    </div>
  )
}
