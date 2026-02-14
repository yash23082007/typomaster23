import { useState, useEffect, useCallback, useRef } from 'react';
import { RotateCcw, Feather, Code, BookOpen, Hash, Zap, ArrowRight } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const CATEGORIES = [
  { id: 'common', label: 'Words', icon: Feather, desc: 'Top English words by frequency' },
  { id: 'quotes', label: 'Quotes', icon: BookOpen, desc: 'Literature, philosophy & science' },
  { id: 'code', label: 'Code', icon: Code, desc: 'Python, JS, Java, C++ snippets' },
  { id: 'numbers', label: 'Numbers', icon: Hash, desc: 'Numbers, URLs & special characters' },
];

const DIFFICULTIES = [
  { id: 'easy', label: 'Easy', desc: 'Top 200 common words' },
  { id: 'medium', label: 'Medium', desc: 'Top 1000 words' },
  { id: 'hard', label: 'Hard', desc: 'Advanced vocabulary' },
];

export default function Practice() {
  const [category, setCategory] = useState('common');
  const [difficulty, setDifficulty] = useState('medium');
  const [text, setText] = useState('');
  const [textSource, setTextSource] = useState('');
  const [input, setInput] = useState('');
  const [isStarted, setIsStarted] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [errors, setErrors] = useState(0);
  const [practiceCount, setPracticeCount] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const fetchText = useCallback(async () => {
    try {
      const wordCount = category === 'code' || category === 'quotes' ? 0 : 30;
      let url = `${API_URL}/api/v1/texts/random?category=${category}&difficulty=${difficulty}`;
      if (wordCount) url += `&word_count=${wordCount}`;
      const res = await fetch(url);
      const data = await res.json();
      setText(data.text);
      setTextSource(data.source || '');
    } catch {
      setText('practice makes progress and every keystroke brings you closer to mastery');
    }
  }, [category, difficulty]);

  useEffect(() => { fetchText(); }, [fetchText]);

  const reset = useCallback(() => {
    setInput('');
    setIsStarted(false);
    setIsFinished(false);
    setStartTime(null);
    setWpm(0);
    setAccuracy(100);
    setErrors(0);
    fetchText();
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [fetchText]);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (isFinished) return;

    if (!isStarted) { setIsStarted(true); setStartTime(Date.now()); }
    setInput(value);

    const elapsed = ((startTime ? Date.now() - startTime : 1)) / 1000 / 60;
    let correct = 0, totalErrors = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === text[i]) correct++;
      else totalErrors++;
    }
    if (elapsed > 0.001) setWpm(Math.max(0, Math.round((correct / 5) / elapsed)));
    setAccuracy(value.length > 0 ? Math.round((correct / value.length) * 100) : 100);
    setErrors(totalErrors);

    if (value.length >= text.length) { setIsFinished(true); setPracticeCount(c => c + 1); }
  };

  const renderText = () => {
    return text.split('').map((char, i) => {
      let className = 'char';
      if (i < input.length) className += input[i] === char ? ' correct' : ' incorrect';
      else if (i === input.length) className += ' current';
      return <span key={i} className={className}>{char}</span>;
    });
  };

  return (
    <div className="animate-fade-in">
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
          <span className="text-gradient">Practice Mode</span>
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Focus on specific content types to build your skills
        </p>
      </div>

      {/* Category Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '24px' }}>
        {CATEGORIES.map(c => {
          const Icon = c.icon;
          const isActive = category === c.id;
          return (
            <button
              key={c.id}
              className={`card ${isActive ? '' : ''}`}
              onClick={() => { setCategory(c.id); reset(); }}
              style={{
                cursor: 'pointer', textAlign: 'center', padding: '18px 12px',
                borderColor: isActive ? 'var(--primary)' : undefined,
                background: isActive ? 'var(--primary-glow)' : undefined,
                transform: isActive ? 'scale(1.02)' : undefined,
                transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                border: `1px solid ${isActive ? 'var(--primary)' : 'var(--border-light)'}`,
              }}
            >
              <Icon size={20} style={{ color: isActive ? 'var(--primary)' : 'var(--text-light)', marginBottom: '6px' }} />
              <div style={{ fontWeight: 700, fontSize: '0.9rem', color: isActive ? 'var(--primary)' : 'var(--text)', marginBottom: '2px' }}>{c.label}</div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{c.desc}</div>
            </button>
          );
        })}
      </div>

      {/* Difficulty */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginBottom: '28px', flexWrap: 'wrap' }}>
        <div className="mode-selector">
          {DIFFICULTIES.map(d => (
            <button key={d.id} className={`mode-btn ${difficulty === d.id ? 'active' : ''}`} onClick={() => { setDifficulty(d.id); reset(); }}>
              {d.label}
            </button>
          ))}
        </div>

        {practiceCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            <Zap size={14} /> {practiceCount} completed
          </div>
        )}
      </div>

      {/* Live stats */}
      {isStarted && !isFinished && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '28px', marginBottom: '20px' }} className="animate-slide-down">
          <div className="stat-card">
            <div className="stat-value">{wpm}</div>
            <div className="stat-label">WPM</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{accuracy}%</div>
            <div className="stat-label">Accuracy</div>
          </div>
        </div>
      )}

      {/* Text area */}
      {!isFinished ? (
        <div className="card" style={{ cursor: 'text', minHeight: '120px', position: 'relative' }} onClick={() => inputRef.current?.focus()}>
          <div className="typing-text" style={{ padding: '8px 0', whiteSpace: category === 'code' ? 'pre-wrap' : undefined, fontFamily: category === 'code' ? 'var(--font-mono)' : undefined, fontSize: category === 'code' ? '0.9rem' : undefined }}>
            {text ? renderText() : <div className="skeleton" style={{ height: '50px' }} />}
          </div>
          <input
            ref={inputRef}
            value={input}
            onChange={handleInput}
            style={{ position: 'absolute', opacity: 0, top: 0, left: 0, width: '100%', height: '100%' }}
            autoFocus autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
          />
          {textSource && textSource !== 'generated' && (
            <p style={{ marginTop: '14px', fontSize: '0.8rem', color: 'var(--text-light)', fontStyle: 'italic' }}>— {textSource}</p>
          )}
        </div>
      ) : (
        <div className="card result-card animate-scale-in" style={{ textAlign: 'center', padding: '36px' }}>
          <div className="result-wpm" style={{ fontSize: '4rem' }}>{wpm}</div>
          <div className="result-label" style={{ marginBottom: '24px' }}>words per minute</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '24px' }}>
            <div className="stat-card">
              <div className="stat-value" style={{ fontSize: '1.5rem' }}>{accuracy}%</div>
              <div className="stat-label">Accuracy</div>
            </div>
            <div className="stat-card">
              <div className="stat-value" style={{ fontSize: '1.5rem' }}>{errors}</div>
              <div className="stat-label">Errors</div>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            <button className="btn btn-primary" onClick={reset}>
              <RotateCcw size={16} /> Next
            </button>
          </div>
        </div>
      )}

      {!isFinished && (
        <div style={{ textAlign: 'center', marginTop: '20px' }}>
          <button className="btn btn-ghost" onClick={reset}><RotateCcw size={13} /> restart</button>
        </div>
      )}
    </div>
  );
}
