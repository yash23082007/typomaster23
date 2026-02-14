import { useState, useEffect } from 'react';
import { Trophy, Medal, Target, Users, Flame, TrendingUp, Clock } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function Leaderboard() {
    const [entries, setEntries] = useState<any[]>([]);
    const [globalStats, setGlobalStats] = useState<any>({});
    const [modeValue, setModeValue] = useState(30);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        Promise.all([
            fetch(`${API_URL}/api/v1/leaderboard?mode=timed&mode_value=${modeValue}`).then(r => r.json()).catch(() => ({ entries: [] })),
            fetch(`${API_URL}/api/v1/leaderboard/stats`).then(r => r.json()).catch(() => ({})),
        ]).then(([lbData, statsData]) => {
            setEntries(lbData.entries || []);
            setGlobalStats(statsData);
            setLoading(false);
        });
    }, [modeValue]);

    const getMedalIcon = (rank: number) => {
        if (rank === 1) return <span style={{ fontSize: '1.3rem' }}>🥇</span>;
        if (rank === 2) return <span style={{ fontSize: '1.3rem' }}>🥈</span>;
        if (rank === 3) return <span style={{ fontSize: '1.3rem' }}>🥉</span>;
        return <span style={{ fontWeight: 700, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>#{rank}</span>;
    };

    return (
        <div className="animate-fade-in">
            <div style={{ textAlign: 'center', marginBottom: '36px' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
                    <span className="text-gradient">Leaderboard</span>
                </h1>
                <p style={{ color: 'var(--text-muted)' }}>Top typists from around the world</p>
            </div>

            {/* Global Stats */}
            <div className="card animate-slide-up" style={{ marginBottom: '20px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
                    {[
                        { icon: Users, value: globalStats.total_sessions || 0, label: 'Total Tests' },
                        { icon: TrendingUp, value: globalStats.average_wpm || 0, label: 'Avg WPM' },
                        { icon: Flame, value: globalStats.highest_wpm || 0, label: 'Best WPM' },
                        { icon: Target, value: (globalStats.total_characters_typed || 0).toLocaleString(), label: 'Chars Typed' },
                    ].map((s, i) => (
                        <div key={i} className={`stat-card stagger-${i + 1}`}>
                            <s.icon size={16} style={{ color: 'var(--text-light)', marginBottom: '6px' }} />
                            <div className="stat-value" style={{ fontSize: '1.5rem' }}>{s.value}</div>
                            <div className="stat-label">{s.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', marginBottom: '20px' }}>
                <div className="mode-selector">
                    <Clock size={13} style={{ alignSelf: 'center', margin: '0 6px 0 10px', color: 'var(--text-muted)' }} />
                    {[15, 30, 60, 120].map(t => (
                        <button key={t} className={`mode-btn ${modeValue === t ? 'active' : ''}`} onClick={() => setModeValue(t)}>
                            {t}s
                        </button>
                    ))}
                </div>
            </div>

            {/* Leaderboard */}
            <div className="card animate-slide-up stagger-2" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '40px' }}>
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="skeleton" style={{ height: '48px', marginBottom: '8px', width: '100%' }} />
                        ))}
                    </div>
                ) : entries.length === 0 ? (
                    <div style={{ padding: '60px', textAlign: 'center' }}>
                        <div className="animate-float">
                            <Trophy size={44} style={{ color: 'var(--text-light)', marginBottom: '16px' }} />
                        </div>
                        <p style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '4px' }}>No entries yet</p>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Complete a typing test to appear on the board!</p>
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th style={{ width: '60px' }}>Rank</th>
                                <th style={{ textAlign: 'center' }}>WPM</th>
                                <th style={{ textAlign: 'center' }}>Accuracy</th>
                                <th style={{ textAlign: 'center' }}>Raw</th>
                                <th style={{ textAlign: 'right' }}>When</th>
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((entry: any, idx: number) => (
                                <tr key={entry.id || idx} className={`animate-slide-up stagger-${Math.min(idx + 1, 5)}`}>
                                    <td style={{ textAlign: 'center' }}>{getMedalIcon(entry.rank || idx + 1)}</td>
                                    <td style={{ textAlign: 'center', fontWeight: 800, color: 'var(--primary)', fontFamily: 'var(--font-mono)', fontSize: '1.05rem' }}>
                                        {entry.wpm}
                                    </td>
                                    <td style={{ textAlign: 'center', fontFamily: 'var(--font-mono)' }}>{entry.accuracy}%</td>
                                    <td style={{ textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{entry.raw_wpm || '—'}</td>
                                    <td style={{ textAlign: 'right', fontSize: '0.82rem', color: 'var(--text-light)' }}>
                                        {new Date(entry.created_at).toLocaleDateString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
