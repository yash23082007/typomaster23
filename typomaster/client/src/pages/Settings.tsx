import { Sun, Moon, Type, Volume2, VolumeX, Trash2, Copy } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Settings() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('typomaster-theme') as 'light' | 'dark') || 'light';
  });
  const [fontSize, setFontSize] = useState(() => localStorage.getItem('typomaster-font-size') || 'medium');
  const [sound, setSound] = useState(() => localStorage.getItem('typomaster-sound') !== 'false');
  const [smoothCaret, setSmoothCaret] = useState(() => localStorage.getItem('typomaster-caret') !== 'false');
  const [sessionToken] = useState(() => localStorage.getItem('typomaster-session-token') || 'none');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.body.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('typomaster-theme', theme);
  }, [theme]);

  useEffect(() => { localStorage.setItem('typomaster-font-size', fontSize); }, [fontSize]);
  useEffect(() => { localStorage.setItem('typomaster-sound', String(sound)); }, [sound]);
  useEffect(() => { localStorage.setItem('typomaster-caret', String(smoothCaret)); }, [smoothCaret]);

  const copyToken = () => {
    navigator.clipboard.writeText(sessionToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const clearData = () => {
    if (confirm('This will clear all your local data — session token, preferences, and history. Continue?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
          <span className="text-gradient">Settings</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>Customize your experience</p>
      </div>

      {/* Theme */}
      <div className="card animate-slide-up stagger-1" style={{ marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Theme</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Switch between light and dark mode</p>
          </div>
          <div className="mode-selector">
            <button className={`mode-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => setTheme('light')}>
              <Sun size={13} style={{ marginRight: 4 }} /> Light
            </button>
            <button className={`mode-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => setTheme('dark')}>
              <Moon size={13} style={{ marginRight: 4 }} /> Dark
            </button>
          </div>
        </div>
      </div>

      {/* Font Size */}
      <div className="card animate-slide-up stagger-2" style={{ marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Font Size</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Typing text display size</p>
          </div>
          <div className="mode-selector">
            {['small', 'medium', 'large'].map(s => (
              <button key={s} className={`mode-btn ${fontSize === s ? 'active' : ''}`} onClick={() => setFontSize(s)}>
                <Type size={s === 'small' ? 11 : s === 'medium' ? 14 : 17} /> {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Sound */}
      <div className="card animate-slide-up stagger-3" style={{ marginBottom: '14px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '2px' }}>Typing Sounds</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>Subtle click sound on each keystroke</p>
          </div>
          <button
            className={`btn ${sound ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setSound(!sound)}
            style={{ padding: '8px 16px', fontSize: '0.82rem' }}
          >
            {sound ? <Volume2 size={14} /> : <VolumeX size={14} />}
            {sound ? 'On' : 'Off'}
          </button>
        </div>
      </div>

      {/* Session Token */}
      <div className="card animate-slide-up stagger-4" style={{ marginBottom: '14px' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '6px' }}>Session Token</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '12px' }}>
          Your anonymous ID for tracking progress. No account needed.
        </p>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <code style={{
            flex: 1, padding: '10px 14px', borderRadius: 'var(--r-sm)',
            background: 'var(--surface)', fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem', color: 'var(--text-secondary)',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {sessionToken}
          </code>
          <button className="btn btn-ghost" onClick={copyToken} style={{ padding: '8px', flexShrink: 0 }}>
            <Copy size={14} /> {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="card animate-slide-up stagger-5" style={{ borderColor: 'var(--error)', background: 'var(--error-glow)' }}>
        <h3 style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '6px', color: 'var(--error)' }}>Danger Zone</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginBottom: '12px' }}>
          Clear all local data including session token, preferences, and history.
        </p>
        <button className="btn" onClick={clearData} style={{ background: 'var(--error)', color: '#fff', fontSize: '0.82rem', padding: '8px 16px' }}>
          <Trash2 size={14} /> Clear All Data
        </button>
      </div>
    </div>
  );
}
