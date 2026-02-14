import { Link } from 'react-router-dom';
import { Keyboard, BarChart3, Code, Globe, Zap, Shield, Sparkles, ArrowRight, BookOpen, Volume2, Moon, Github, Instagram, Linkedin, Mail } from 'lucide-react';

const features = [
    {
        icon: Keyboard,
        title: 'Typing Test',
        desc: 'Time-based, word-count, and quote modes with real-time WPM, accuracy, and consistency tracking.',
        color: 'var(--primary)',
    },
    {
        icon: BookOpen,
        title: 'Rich Text Library',
        desc: '150+ curated quotes from literature, philosophy, and science. Code snippets in Python, JavaScript, Java, and C++.',
        color: 'var(--secondary)',
    },
    {
        icon: BarChart3,
        title: 'Deep Analytics',
        desc: 'WPM trend charts, keyboard heatmaps, per-key accuracy, and session history all stored locally.',
        color: 'var(--primary)',
    },
    {
        icon: Globe,
        title: 'Global Leaderboard',
        desc: 'Compete with typists worldwide. Filter by mode and time. No account needed.',
        color: 'var(--secondary)',
    },
    {
        icon: Volume2,
        title: 'Keyboard Sounds',
        desc: 'Subtle, satisfying click sounds generated in real-time. Toggle on or off anytime.',
        color: 'var(--primary)',
    },
    {
        icon: Moon,
        title: 'Dark Mode',
        desc: "Easy on the eyes with a warm, organic dark theme that's designed for long practice sessions.",
        color: 'var(--secondary)',
    },
];

export default function About() {
    return (
        <div className="animate-fade-in">
            {/* Hero */}
            <div style={{ textAlign: 'center', marginBottom: '48px', paddingTop: '24px' }}>
                <div className="animate-breathe" style={{ fontSize: '3rem', marginBottom: '16px' }}>⌨️</div>
                <h1 style={{ fontSize: '2.4rem', fontWeight: 800, letterSpacing: '-0.04em', marginBottom: '12px' }}>
                    <span className="text-gradient">TypoMaster</span>
                </h1>
                <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '480px', margin: '0 auto', lineHeight: 1.7 }}>
                    A warm, human typing experience. Practice with real literature, track your progress with beautiful analytics, and find your flow.
                </p>
                <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'center', gap: '12px' }}>
                    <Link to="/" className="btn btn-primary">
                        <Zap size={16} /> Start Typing
                    </Link>
                    <Link to="/analytics" className="btn btn-secondary">
                        <Sparkles size={16} /> View Stats
                    </Link>
                </div>
            </div>

            {/* Features Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '40px' }}>
                {features.map((f, i) => (
                    <div key={i} className={`card animate-slide-up stagger-${Math.min(i + 1, 5)}`} style={{ textAlign: 'center', padding: '28px 20px' }}>
                        <div style={{
                            width: '48px', height: '48px', borderRadius: 'var(--r-md)',
                            background: f.color === 'var(--primary)' ? 'var(--primary-glow)' : 'var(--secondary-glow)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            margin: '0 auto 14px',
                        }}>
                            <f.icon size={22} style={{ color: f.color }} />
                        </div>
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '6px' }}>{f.title}</h3>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
                    </div>
                ))}
            </div>

            {/* How it works */}
            <div className="card animate-slide-up" style={{ marginBottom: '32px', textAlign: 'center', padding: '36px' }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '24px' }}>
                    How It Works
                </h2>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', flexWrap: 'wrap' }}>
                    {[
                        { step: '1', title: 'Choose a mode', desc: 'Time, words, quotes, or code' },
                        { step: '2', title: 'Start typing', desc: 'Click the text area and begin' },
                        { step: '3', title: 'See your results', desc: 'WPM, accuracy, and trend charts' },
                        { step: '4', title: 'Improve over time', desc: 'Track progress in analytics' },
                    ].map((s, i) => (
                        <div key={i} style={{ textAlign: 'center', maxWidth: '160px' }}>
                            <div style={{
                                width: '36px', height: '36px', borderRadius: '50%',
                                background: 'var(--primary)', color: '#fff',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontWeight: 800, fontSize: '0.9rem', margin: '0 auto 10px',
                            }}>{s.step}</div>
                            <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: '4px' }}>{s.title}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{s.desc}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Privacy */}
            <div className="card animate-slide-up" style={{ textAlign: 'center', padding: '36px', marginBottom: '32px' }}>
                <Shield size={28} style={{ color: 'var(--primary)', marginBottom: '12px' }} />
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '12px' }}>Privacy First</h2>
                <p style={{ color: 'var(--text-muted)', maxWidth: '500px', margin: '0 auto', lineHeight: 1.8 }}>
                    No account required. No email. No password. Your typing history is tracked via a random session token stored in your browser. You own your data — always.
                </p>
            </div>

            {/* Creator / Social */}
            <div className="card animate-slide-up" style={{ textAlign: 'center', padding: '36px', marginBottom: '32px' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 800, marginBottom: '6px' }}>Built by Yash Vijay</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                    Developer · Designer · Typing Enthusiast
                </p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
                    <a href="https://github.com/yash23082007" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '0.82rem' }}>
                        <Github size={15} /> GitHub
                    </a>
                    <a href="https://www.linkedin.com/in/yash-vijay-b0a75937a" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '0.82rem' }}>
                        <Linkedin size={15} /> LinkedIn
                    </a>
                    <a href="https://www.instagram.com/yash_vj23" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '0.82rem' }}>
                        <Instagram size={15} /> Instagram
                    </a>
                    <a href="mailto:ktanayash@gmail.com" className="btn btn-secondary" style={{ padding: '10px 18px', fontSize: '0.82rem' }}>
                        <Mail size={15} /> Email
                    </a>
                </div>
            </div>

            {/* Footer CTA */}
            <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px' }}>
                    Built with care using React, FastAPI, and SQLite.
                </p>
                <Link to="/" className="btn btn-warm">
                    Start Typing <ArrowRight size={16} />
                </Link>
            </div>
        </div>
    );
}
