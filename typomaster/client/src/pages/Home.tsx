import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Timer, Hash, Quote, Code, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Area, AreaChart } from 'recharts';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

type Mode = 'timed' | 'words' | 'quote' | 'code';
const TIME_OPTIONS = [15, 30, 60, 120];
const WORD_OPTIONS = [10, 25, 50, 100];

// Click sound (inline, no external file needed)
const playClickSound = () => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 800 + Math.random() * 400;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0.03, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.05);
  } catch { }
};

export default function Home() {
  const [mode, setMode] = useState<Mode>('timed');
  const [modeValue, setModeValue] = useState(30);
  const [text, setText] = useState('');
  const [textSource, setTextSource] = useState('');
  const [input, setInput] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(30);
  const [wpm, setWpm] = useState(0);
  const [rawWpm, setRawWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const [consistency, setConsistency] = useState(0);
  const [wpmHistory, setWpmHistory] = useState<{ sec: number; wpm: number; raw: number }[]>([]);
  const [keyStats, setKeyStats] = useState<Record<string, { correct: number; total: number }>>({});
  const [isFocused, setIsFocused] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => localStorage.getItem('typomaster-sound') !== 'false');
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const wpmIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const textContainerRef = useRef<HTMLDivElement>(null);

  // Fetch text
  const fetchText = useCallback(async () => {
    try {
      let url = `${API_URL}/api/v1/texts/random?`;
      if (mode === 'quote') url += 'category=quotes';
      else if (mode === 'code') url += 'category=code';
      else url += `category=common&word_count=${mode === 'words' ? modeValue : 40}`;
      const res = await fetch(url);
      const data = await res.json();
      setText(data.text);
      setTextSource(data.source || '');
    } catch {
      setText('the quick brown fox jumps over the lazy dog');
      setTextSource('fallback');
    }
  }, [mode, modeValue]);

  useEffect(() => { fetchText(); }, [fetchText]);

  // Reset
  const reset = useCallback(() => {
    setInput('');
    setIsStarted(false);
    setIsFinished(false);
    setStartTime(null);
    setTimeLeft(mode === 'timed' ? modeValue : 999);
    setWpm(0);
    setRawWpm(0);
    setAccuracy(100);
    setErrors(0);
    setConsistency(0);
    setWpmHistory([]);
    setKeyStats({});
    if (timerRef.current) clearInterval(timerRef.current);
    if (wpmIntervalRef.current) clearInterval(wpmIntervalRef.current);
    fetchText();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [mode, modeValue, fetchText]);

  // Timer countdown
  useEffect(() => {
    if (isStarted && mode === 'timed' && !isFinished) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            setIsFinished(true);
            if (timerRef.current) clearInterval(timerRef.current);
            if (wpmIntervalRef.current) clearInterval(wpmIntervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => { if (timerRef.current) clearInterval(timerRef.current); };
    }
  }, [isStarted, mode, isFinished]);

  // WPM tracking interval (per-second)
  useEffect(() => {
    if (isStarted && !isFinished && startTime) {
      wpmIntervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000 / 60;
        if (elapsed <= 0) return;
        const sec = Math.round((Date.now() - startTime) / 1000);

        let correctChars = 0;
        for (let i = 0; i < input.length; i++) {
          if (input[i] === text[i]) correctChars++;
        }
        const currentWpm = Math.max(0, Math.round((correctChars / 5) / elapsed));
        const currentRaw = Math.max(0, Math.round((input.length / 5) / elapsed));

        setWpmHistory(prev => {
          // Only add if new second
          if (prev.length > 0 && prev[prev.length - 1].sec >= sec) return prev;
          return [...prev, { sec, wpm: currentWpm, raw: currentRaw }];
        });
      }, 1000);
      return () => { if (wpmIntervalRef.current) clearInterval(wpmIntervalRef.current); };
    }
  }, [isStarted, isFinished, startTime, input, text]);

  // Calculate stats
  const calculateStats = useCallback((typed: string) => {
    if (!startTime && !isStarted) return;
    const elapsed = ((startTime ? Date.now() - startTime : 1)) / 1000 / 60;
    if (elapsed <= 0) return;

    let correctChars = 0;
    let totalErrors = 0;
    for (let i = 0; i < typed.length; i++) {
      if (typed[i] === text[i]) correctChars++;
      else totalErrors++;
    }

    setWpm(Math.max(0, Math.round((correctChars / 5) / elapsed)));
    setRawWpm(Math.max(0, Math.round((typed.length / 5) / elapsed)));
    setAccuracy(typed.length > 0 ? Math.round((correctChars / typed.length) * 100) : 100);
    setErrors(totalErrors);

    // Calculate consistency from WPM history
    if (wpmHistory.length > 2) {
      const wpms = wpmHistory.map(h => h.wpm);
      const avg = wpms.reduce((a, b) => a + b, 0) / wpms.length;
      const variance = wpms.reduce((sum, w) => sum + Math.pow(w - avg, 2), 0) / wpms.length;
      const stdDev = Math.sqrt(variance);
      setConsistency(Math.max(0, Math.round(100 - (stdDev / Math.max(avg, 1)) * 100)));
    }
  }, [startTime, text, isStarted, wpmHistory]);

  // Handle typing
  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (isFinished) return;

    if (!isStarted) {
      setIsStarted(true);
      setStartTime(Date.now());
      setTimeLeft(mode === 'timed' ? modeValue : 999);
    }

    // Track per-key stats
    if (value.length > input.length) {
      const newChar = value[value.length - 1];
      const expectedChar = text[value.length - 1];
      const key = newChar.toLowerCase();
      setKeyStats(prev => {
        const stat = prev[key] || { correct: 0, total: 0 };
        return {
          ...prev,
          [key]: {
            correct: stat.correct + (newChar === expectedChar ? 1 : 0),
            total: stat.total + 1,
          }
        };
      });
      if (soundEnabled) playClickSound();
    }

    setInput(value);
    calculateStats(value);

    // Check if finished (word/quote/code mode)
    if (mode !== 'timed' && value.length >= text.length) {
      setIsFinished(true);
      if (timerRef.current) clearInterval(timerRef.current);
      if (wpmIntervalRef.current) clearInterval(wpmIntervalRef.current);
      calculateStats(value);
    }
  };

  // Save result
  useEffect(() => {
    if (isFinished && wpm > 0) {
      const sessionToken = localStorage.getItem('typomaster-session-token') || crypto.randomUUID();
      localStorage.setItem('typomaster-session-token', sessionToken);

      fetch(`${API_URL}/api/v1/sessions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          wpm,
          raw_wpm: rawWpm,
          accuracy,
          consistency,
          duration: startTime ? Math.round((Date.now() - startTime) / 1000) : 0,
          error_count: errors,
          correct_chars: input.length - errors,
          total_chars: input.length,
          mode,
          mode_value: modeValue,
          session_token: sessionToken,
          wpm_over_time: wpmHistory,
          char_errors: Object.fromEntries(
            Object.entries(keyStats).filter(([_, s]) => s.total > s.correct)
          ),
        }),
      }).catch(console.error);
    }
  }, [isFinished]);

  // Words array for word-level display
  const words = useMemo(() => text.split(' '), [text]);
  const inputWords = useMemo(() => input.split(' '), [input]);

  // Progress percentage
  const progress = text.length > 0 ? Math.min((input.length / text.length) * 100, 100) : 0;

  // Render text with word-level wrapping
  const renderText = () => {
    let charIndex = 0;
    return words.map((word, wi) => {
      const chars = [];
      for (let ci = 0; ci < word.length; ci++) {
        const globalIdx = charIndex + ci;
        let className = 'char';
        if (globalIdx < input.length) {
          className += input[globalIdx] === text[globalIdx] ? ' correct' : ' incorrect';
        } else if (globalIdx === input.length) {
          className += ' current';
        }
        chars.push(
          <span key={globalIdx} className={className} data-idx={globalIdx}>
            {word[ci]}
          </span>
        );
      }
      charIndex += word.length;

      // Add space
      if (wi < words.length - 1) {
        const spaceIdx = charIndex;
        let spaceClass = 'char';
        if (spaceIdx < input.length) {
          spaceClass += input[spaceIdx] === ' ' ? ' correct' : ' incorrect';
        } else if (spaceIdx === input.length) {
          spaceClass += ' current';
        }
        chars.push(
          <span key={`space-${wi}`} className={spaceClass} data-idx={spaceIdx}>
            {' '}
          </span>
        );
        charIndex++;
      }

      return (
        <span key={wi} className="word" style={{ marginRight: 0 }}>
          {chars}
        </span>
      );
    });
  };

  const handleModeChange = (newMode: Mode) => {
    setMode(newMode);
    if (newMode === 'timed') setModeValue(30);
    else if (newMode === 'words') setModeValue(25);
    else setModeValue(0);
  };

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <h1 style={{ fontSize: '2.4rem', fontWeight: 800, marginBottom: '6px', letterSpacing: '-0.03em' }}>
          <span className="text-gradient">Find your flow.</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '400px', margin: '0 auto' }}>
          Start typing to begin — no account needed, just you and the keys.
        </p>
      </div>

      {/* Mode Controls */}
      <div className="mode-controls" style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginBottom: '28px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="mode-selector">
          {([
            { id: 'timed', icon: Timer, label: 'time' },
            { id: 'words', icon: Hash, label: 'words' },
            { id: 'quote', icon: Quote, label: 'quote' },
            { id: 'code', icon: Code, label: 'code' },
          ] as const).map(m => (
            <button
              key={m.id}
              className={`mode-btn ${mode === m.id ? 'active' : ''}`}
              onClick={() => handleModeChange(m.id)}
            >
              <m.icon size={13} style={{ marginRight: 3, verticalAlign: 'middle' }} />
              {m.label}
            </button>
          ))}
        </div>

        {mode === 'timed' && (
          <div className="mode-selector">
            {TIME_OPTIONS.map(t => (
              <button key={t} className={`mode-btn ${modeValue === t ? 'active' : ''}`} onClick={() => setModeValue(t)}>{t}s</button>
            ))}
          </div>
        )}

        {mode === 'words' && (
          <div className="mode-selector">
            {WORD_OPTIONS.map(w => (
              <button key={w} className={`mode-btn ${modeValue === w ? 'active' : ''}`} onClick={() => setModeValue(w)}>{w}</button>
            ))}
          </div>
        )}

        <button
          onClick={() => { setSoundEnabled(!soundEnabled); localStorage.setItem('typomaster-sound', String(!soundEnabled)); }}
          className="btn-ghost"
          style={{ padding: '7px', borderRadius: 'var(--r-pill)', display: 'flex', alignItems: 'center', border: 'none', cursor: 'pointer', background: 'transparent', color: 'var(--text-muted)' }}
          title={soundEnabled ? 'Sound on' : 'Sound off'}
        >
          {soundEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />}
        </button>
      </div>

      {/* Live Stats Bar */}
      {isStarted && !isFinished && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '28px', marginBottom: '20px' }} className="animate-slide-down">
          <div className="stat-card">
            <div className="stat-value">{wpm}</div>
            <div className="stat-label">WPM</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{accuracy}<span style={{ fontSize: '1rem' }}>%</span></div>
            <div className="stat-label">Accuracy</div>
          </div>
          {mode === 'timed' && (
            <div className="stat-card">
              <div className="stat-value" style={{ color: timeLeft <= 5 ? 'var(--error)' : undefined }}>{timeLeft}<span style={{ fontSize: '1rem' }}>s</span></div>
              <div className="stat-label">Time</div>
            </div>
          )}
          {mode !== 'timed' && (
            <div className="stat-card">
              <div className="stat-value">{Math.round(progress)}<span style={{ fontSize: '1rem' }}>%</span></div>
              <div className="stat-label">Progress</div>
            </div>
          )}
        </div>
      )}

      {/* Progress bar */}
      {isStarted && !isFinished && mode !== 'timed' && (
        <div className="progress-bar" style={{ marginBottom: '20px', maxWidth: '500px', margin: '0 auto 20px' }}>
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      )}

      {/* Typing Area */}
      {!isFinished ? (
        <div
          className={`typing-area ${isFocused ? 'focused' : ''}`}
          onClick={() => inputRef.current?.focus()}
        >
          <div className="card" style={{ minHeight: '160px', position: 'relative' }}>
            <div className="typing-text" ref={textContainerRef} style={{ padding: '8px 0' }}>
              {text ? renderText() : (
                <div className="skeleton" style={{ height: '60px', width: '100%' }} />
              )}
            </div>

            {/* Hidden input */}
            <input
              ref={inputRef}
              value={input}
              onChange={handleInput}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              style={{ position: 'absolute', opacity: 0, top: 0, left: 0, width: '100%', height: '100%', cursor: 'text' }}
              autoFocus
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck={false}
            />

            {/* Click to focus hint */}
            {!isFocused && !isStarted && (
              <div style={{
                position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(250, 248, 243, 0.85)', borderRadius: 'var(--r-lg)',
                backdropFilter: 'blur(4px)', cursor: 'text',
              }}>
                <p className="animate-breathe" style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.95rem' }}>
                  👆 Click here to start typing
                </p>
              </div>
            )}

            {/* Source attribution */}
            {textSource && textSource !== 'generated' && textSource !== 'fallback' && (
              <p style={{ marginTop: '16px', fontSize: '0.8rem', color: 'var(--text-light)', fontStyle: 'italic' }}>
                — {textSource}
              </p>
            )}
          </div>
        </div>
      ) : (
        /* ===== RESULTS SCREEN ===== */
        <div className="card result-card animate-scale-in" style={{ padding: '40px 28px' }}>
          {/* Big WPM */}
          <div style={{ marginBottom: '28px' }}>
            <div className="result-wpm">{wpm}</div>
            <div className="result-label">words per minute</div>
          </div>

          {/* Stats grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '32px', maxWidth: '500px', margin: '0 auto 32px' }}>
            {[
              { value: rawWpm, label: 'Raw WPM' },
              { value: `${accuracy}%`, label: 'Accuracy' },
              { value: `${consistency}%`, label: 'Consistency' },
              { value: errors, label: 'Errors' },
            ].map((s, i) => (
              <div key={i} className={`stat-card animate-slide-up stagger-${i + 1}`}>
                <div className="stat-value" style={{ fontSize: '1.8rem' }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          {/* WPM over time chart */}
          {wpmHistory.length > 2 && (
            <div className="animate-slide-up stagger-5" style={{ marginBottom: '32px' }}>
              <h3 style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '12px' }}>
                WPM Over Time
              </h3>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={wpmHistory}>
                  <defs>
                    <linearGradient id="wpmGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="sec" tick={{ fontSize: 11, fill: 'var(--text-light)' }} tickFormatter={v => `${v}s`} />
                  <YAxis tick={{ fontSize: 11, fill: 'var(--text-light)' }} width={35} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-card)', borderRadius: '12px',
                      border: '1px solid var(--border-light)', fontFamily: 'var(--font-body)',
                      fontSize: '0.82rem', boxShadow: 'var(--shadow-md)',
                    }}
                    formatter={(val: number, name: string) => [val, name === 'wpm' ? 'WPM' : 'Raw']}
                    labelFormatter={l => `${l}s`}
                  />
                  <Area type="monotone" dataKey="wpm" stroke="var(--primary)" strokeWidth={2.5} fill="url(#wpmGrad)" />
                  <Line type="monotone" dataKey="raw" stroke="var(--secondary)" strokeWidth={1.5} dot={false} strokeDasharray="4 4" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={reset}>
              <RotateCcw size={16} /> Try Again
            </button>
            <Link to="/analytics" className="btn btn-secondary">
              <Sparkles size={16} /> View Analytics
            </Link>
            <Link to="/leaderboard" className="btn btn-ghost">
              Check Leaderboard →
            </Link>
          </div>
        </div>
      )}

      {/* Reset button */}
      {!isFinished && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button className="btn btn-ghost" onClick={reset} style={{ fontSize: '0.82rem' }}>
            <RotateCcw size={13} /> tab + enter to restart
          </button>
        </div>
      )}
    </div>
  );
}
