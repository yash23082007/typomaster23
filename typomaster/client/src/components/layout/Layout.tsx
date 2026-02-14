import { Outlet, Link, useLocation } from 'react-router-dom';
import { Keyboard, BarChart3, Trophy, Settings, Feather, Sun, Moon, Info } from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
    { path: '/', label: 'Type', icon: Keyboard },
    { path: '/practice', label: 'Practice', icon: Feather },
    { path: '/analytics', label: 'Stats', icon: BarChart3 },
    { path: '/leaderboard', label: 'Board', icon: Trophy },
    { path: '/about', label: 'About', icon: Info },
    { path: '/settings', label: 'Settings', icon: Settings },
];

export function Layout() {
    const location = useLocation();
    const [theme, setTheme] = useState<'light' | 'dark'>(() => {
        return (localStorage.getItem('typomaster-theme') as 'light' | 'dark') || 'light';
    });

    useEffect(() => {
        document.body.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('typomaster-theme', theme);
    }, [theme]);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            {/* Navbar */}
            <header className="container">
                <nav className="navbar">
                    <Link to="/" className="navbar-brand" style={{ textDecoration: 'none' }}>
                        <div className="brand-dot" />
                        <span>typo<span style={{ color: 'var(--primary)' }}>master</span></span>
                    </Link>

                    <div className="nav-links">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path;
                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={`nav-link ${isActive ? 'active' : ''}`}
                                >
                                    <Icon size={15} />
                                    <span className="nav-label">{item.label}</span>
                                </Link>
                            );
                        })}

                        <button
                            onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
                            className="nav-link"
                            style={{ border: 'none', cursor: 'pointer', background: 'none' }}
                            aria-label="Toggle theme"
                        >
                            {theme === 'light' ? <Moon size={15} /> : <Sun size={15} />}
                        </button>
                    </div>
                </nav>
            </header>

            {/* Main Content */}
            <main className="container" style={{ flex: 1, paddingTop: '28px', paddingBottom: '48px' }}>
                <Outlet />
            </main>

            {/* Footer */}
            <footer
                className="container"
                style={{
                    padding: '18px 24px',
                    textAlign: 'center',
                    fontSize: '0.75rem',
                    color: 'var(--text-light)',
                    borderTop: '1px solid var(--border-light)',
                    letterSpacing: '0.03em',
                }}
            >
                crafted with care by{' '}
                <a href="https://github.com/yash23082007" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: 700 }}>
                    Yash Vijay
                </a>
                {' · '}
                <span style={{ color: 'var(--primary)', fontWeight: 700 }}>typomaster</span> v2.0
                <div style={{ marginTop: '6px', display: 'flex', justifyContent: 'center', gap: '16px' }}>
                    <a href="https://github.com/yash23082007" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-light)' }}>GitHub</a>
                    <a href="https://www.linkedin.com/in/yash-vijay-b0a75937a" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-light)' }}>LinkedIn</a>
                    <a href="https://www.instagram.com/yash_vj23" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-light)' }}>Instagram</a>
                    <a href="mailto:ktanayash@gmail.com" style={{ color: 'var(--text-light)' }}>Email</a>
                </div>
            </footer>
        </div>
    );
}
