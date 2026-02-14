import { useMemo } from 'react';
import type { KeyStats, HeatmapData } from '@/types';

interface KeyboardHeatmapProps {
  data: HeatmapData;
}

// Keyboard layout (QWERTY)
const KEYBOARD_ROWS = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
  [' '],
];

export default function KeyboardHeatmap({ data }: KeyboardHeatmapProps) {
  const { keys, weakKeys } = data;

  const getKeyColor = (key: string): string => {
    const stats = keys[key.toLowerCase()];
    if (!stats) return 'bg-dark-700 border-dark-600 text-dark-400';

    const errorRate = stats.errorRate;
    
    if (errorRate >= 0.2) {
      return 'bg-red-900/50 border-red-600 text-red-300'; // Hot - many errors
    } else if (errorRate >= 0.1) {
      return 'bg-orange-900/50 border-orange-600 text-orange-300';
    } else if (errorRate >= 0.05) {
      return 'bg-yellow-900/50 border-yellow-600 text-yellow-300'; // Warm
    } else if (errorRate > 0) {
      return 'bg-green-900/50 border-green-600 text-green-300';
    }
    
    return 'bg-blue-900/50 border-blue-600 text-blue-300'; // Cold - perfect
  };

  const getKeyTooltip = (key: string): string => {
    const stats = keys[key.toLowerCase()];
    if (!stats) return 'No data';
    
    return `${stats.totalAttempts} attempts, ${stats.errors} errors (${Math.round(stats.errorRate * 100)}%)`;
  };

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold mb-4">Keyboard Heatmap</h3>
      
      <div className="flex flex-col items-center gap-2">
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1.5 justify-center">
            {row.map((key) => {
              const isSpace = key === ' ';
              const isWeak = weakKeys.includes(key.toLowerCase());
              
              return (
                <div
                  key={key}
                  title={getKeyTooltip(key)}
                  className={`
                    ${isSpace ? 'w-48' : 'w-10'} h-10
                    rounded-lg flex items-center justify-center
                    font-mono text-sm border transition-all
                    hover:scale-105 cursor-default
                    ${getKeyColor(key)}
                    ${isWeak ? 'ring-2 ring-red-500 ring-offset-2 ring-offset-dark-800' : ''}
                  `}
                >
                  {isSpace ? 'Space' : key.toUpperCase()}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center justify-center gap-6 mt-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-900/50 border border-blue-600" />
          <span className="text-dark-400">Perfect</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-yellow-900/50 border border-yellow-600" />
          <span className="text-dark-400">Some errors</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-red-900/50 border border-red-600" />
          <span className="text-dark-400">Needs work</span>
        </div>
      </div>

      {/* Weak keys callout */}
      {weakKeys.length > 0 && (
        <div className="mt-4 p-3 bg-red-900/20 border border-red-800 rounded-lg">
          <p className="text-sm text-red-300">
            <strong>Focus on these keys:</strong>{' '}
            {weakKeys.map((k) => k.toUpperCase()).join(', ')}
          </p>
        </div>
      )}
    </div>
  );
}
