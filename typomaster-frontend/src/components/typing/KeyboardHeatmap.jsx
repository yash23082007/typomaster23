/**
 * TypoMaster - Keyboard Heatmap
 * 
 * Visual keyboard displaying error frequency per key.
 */

import { useMemo } from 'react'
import { useTypingStore } from '../../stores/typingStore'
import clsx from 'clsx'

const KEYBOARD_LAYOUT = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'Backspace'],
  ['Tab', 'q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['Caps', 'a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'", 'Enter'],
  ['Shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/', 'Shift'],
  ['Ctrl', 'Win', 'Alt', 'Space', 'Alt', 'Fn', 'Ctrl'],
]

const KEY_WIDTHS = {
  'Backspace': 'w-20', 'Tab': 'w-14', 'Caps': 'w-16', 'Enter': 'w-18',
  'Shift': 'w-20', 'Space': 'w-64', 'Ctrl': 'w-12', 'Win': 'w-10', 'Alt': 'w-10', 'Fn': 'w-10',
}

const KEY_DISPLAY = {
  'Backspace': '⌫', 'Tab': '⇥', 'Caps': '⇪', 'Enter': '↵', 'Shift': '⇧', 'Space': '', 'Win': '⊞',
}

export default function KeyboardHeatmap({ activeKey = null, showHeatmap = true }) {
  const errorMap = useTypingStore(state => state.errorMap)

  const maxErrors = useMemo(() => {
    const values = Object.values(errorMap)
    return values.length > 0 ? Math.max(...values) : 1
  }, [errorMap])

  const getHeatmapClass = (key) => {
    if (!showHeatmap) return ''
    const errors = errorMap[key.toLowerCase()] || 0
    if (errors === 0) return ''
    const intensity = errors / maxErrors
    if (intensity >= 0.7) return 'keyboard-key--heatmap-hot'
    if (intensity >= 0.4) return 'keyboard-key--heatmap-warm'
    if (intensity >= 0.1) return 'keyboard-key--heatmap-cool'
    return 'keyboard-key--heatmap-cold'
  }

  const isKeyActive = (key) => {
    if (!activeKey) return false
    const normalizedActive = activeKey.toLowerCase()
    const normalizedKey = key.toLowerCase()
    if (key === 'Space' && normalizedActive === ' ') return true
    return normalizedKey === normalizedActive
  }

  return (
    <div className="bg-white rounded-xl border p-4" style={{ borderColor: 'var(--border-light)' }}>
      {/* Legend */}
      {showHeatmap && Object.keys(errorMap).length > 0 && (
        <div className="flex items-center justify-center gap-4 mb-3 text-xs">
          <span className="text-dark-400">Error Frequency:</span>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-blue-50 border border-blue-200" />
              <span className="text-dark-400">Low</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-amber-50 border border-amber-300" />
              <span className="text-dark-400">Med</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded bg-red-50 border border-red-300" />
              <span className="text-dark-400">High</span>
            </div>
          </div>
        </div>
      )}

      {/* Keyboard */}
      <div className="flex flex-col items-center gap-1">
        {KEYBOARD_LAYOUT.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1">
            {row.map((key, keyIndex) => {
              const isActive = isKeyActive(key)
              const heatmapClass = getHeatmapClass(key)
              const width = KEY_WIDTHS[key] || 'w-10'
              const display = KEY_DISPLAY[key] ?? key.toUpperCase()
              const errors = errorMap[key.toLowerCase()] || 0

              return (
                <div
                  key={`${rowIndex}-${keyIndex}`}
                  className={clsx(
                    'keyboard-key',
                    width,
                    isActive && 'keyboard-key--active',
                    heatmapClass,
                  )}
                >
                  <span className="text-dark-500 text-xs">{display}</span>
                  {showHeatmap && errors > 0 && (
                    <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-red-500 text-white text-[9px] rounded-full flex items-center justify-center font-medium">
                      {errors}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
