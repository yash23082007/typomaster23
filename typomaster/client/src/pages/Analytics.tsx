import { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { TrendingUp, Keyboard, Activity, Award, BarChart3 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// QWERTY keyboard layout for heatmap
const KEYBOARD_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

function getAccuracyClass(accuracy: number | null): string {
  if (accuracy === null) return 'accuracy-none';
  if (accuracy >= 95) return 'accuracy-high';
  if (accuracy >= 85) return 'accuracy-good';
  if (accuracy >= 70) return 'accuracy-mid';
  return 'accuracy-low';
}

export default function Analytics() {
  const [data, setData] = useState<any>(null);
  const [heatmap, setHeatmap] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const sessionToken = localStorage.getItem('typomaster-session-token');
    const params = sessionToken ? `?session_token=${sessionToken}` : '';

    Promise.all([
      fetch(`${API_URL}/api/v1/analytics${params}`).then(r => r.json()).catch(() => null),
      fetch(`${API_URL}/api/v1/analytics/heatmap${params}`).then(r => r.json()).catch(() => null),
    ]).then(([analyticsData, heatmapData]) => {
      setData(analyticsData);
      setHeatmap(heatmapData);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <div className="animate-fade-in" style={{ padding: '60px 0' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '500px', margin: '0 auto' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="skeleton" style={{ height: '80px', width: '100%' }} />
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.stats?.total_sessions === 0) {
    return (
      <div className="animate-fade-in" style={{ textAlign: 'center', padding: '80px 0' }}>
        <div className="animate-float">
          <Activity size={52} style={{ color: 'var(--text-light)', marginBottom: '20px' }} />
        </div>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '8px' }}>No data yet</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '320px', margin: '0 auto 24px' }}>
          Complete a few typing tests and your progress will appear here — charts, heatmap, and all.
        </p>
        <a href="/" className="btn btn-primary">Start Typing</a>
      </div>
    );
  }

  const { stats, wpm_history, recent_sessions } = data;

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
          <span className="text-gradient">Your Progress</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
          Track your improvement over time
        </p>
      </div>

      {/* Overview Stats */}
      <div className="card animate-slide-up" style={{ marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
          {[
            { icon: TrendingUp, value: stats.average_wpm, label: 'Avg WPM' },
            { icon: Award, value: stats.best_wpm, label: 'Best WPM' },
            { icon: Activity, value: `${stats.average_accuracy}%`, label: 'Avg Accuracy' },
            { icon: BarChart3, value: stats.total_sessions, label: 'Tests' },
            { icon: Keyboard, value: stats.total_chars?.toLocaleString() || '0', label: 'Chars Typed' },
          ].map((s, i) => (
            <div key={i} className={`stat-card stagger-${i + 1}`}>
              <s.icon size={16} style={{ color: 'var(--text-light)', marginBottom: '6px' }} />
              <div className="stat-value" style={{ fontSize: '1.6rem' }}>{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* WPM Trend Chart */}
      {wpm_history && wpm_history.length > 1 && (
        <div className="card animate-slide-up stagger-2" style={{ marginBottom: '20px' }}>
          <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>
            WPM Trend
          </h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={wpm_history}>
              <defs>
                <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-light)" />
              <XAxis dataKey="timestamp" hide />
              <YAxis tick={{ fontSize: 11, fill: 'var(--text-light)' }} width={35} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-card)', borderRadius: '12px',
                  border: '1px solid var(--border-light)', fontSize: '0.82rem',
                  fontFamily: 'var(--font-body)', boxShadow: 'var(--shadow-md)',
                }}
              />
              <Area type="monotone" dataKey="wpm" stroke="var(--primary)" strokeWidth={2.5} fill="url(#trendGrad)" dot={{ r: 3, fill: 'var(--primary)' }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Keyboard Heatmap */}
      <div className="card animate-slide-up stagger-3" style={{ marginBottom: '20px' }}>
        <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>
          Keyboard Accuracy Heatmap
        </h3>
        <div className="keyboard">
          {KEYBOARD_ROWS.map((row, ri) => (
            <div key={ri} className="keyboard-row" style={{ paddingLeft: ri === 1 ? '16px' : ri === 2 ? '40px' : '0' }}>
              {row.map(key => {
                const keyData = heatmap?.keys?.[key];
                const accuracy = keyData ? Math.round((keyData.correct / keyData.total) * 100) : null;
                return (
                  <div
                    key={key}
                    className={`key ${getAccuracyClass(accuracy)}`}
                    title={accuracy !== null ? `${key.toUpperCase()}: ${accuracy}% accuracy (${keyData.total} typed)` : `${key.toUpperCase()}: no data`}
                  >
                    {key.toUpperCase()}
                    {accuracy !== null && (
                      <span style={{ position: 'absolute', bottom: '2px', right: '3px', fontSize: '0.5rem', opacity: 0.7 }}>
                        {accuracy}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-light)', marginTop: '12px' }}>
          🟢 High accuracy → 🟡 Medium → 🔴 Needs practice
        </p>
      </div>

      {/* Recent Sessions */}
      {recent_sessions && recent_sessions.length > 0 && (
        <div className="card animate-slide-up stagger-4">
          <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '16px' }}>
            Recent Tests
          </h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>WPM</th>
                <th>Accuracy</th>
                <th>Mode</th>
                <th style={{ textAlign: 'right' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {recent_sessions.map((s: any) => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-mono)' }}>{s.wpm}</td>
                  <td style={{ fontFamily: 'var(--font-mono)' }}>{s.accuracy}%</td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{s.mode} {s.mode_value ? `· ${s.mode_value}` : ''}</td>
                  <td style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-light)' }}>{new Date(s.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
