import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useAccessibilityStore } from './stores/accessibilityStore'

// Layout
import Layout from './components/layout/Layout'

// Pages
import Home from './pages/Home'
import Practice from './pages/Practice'
import WeakKeyDrill from './pages/WeakKeyDrill'
import Analytics from './pages/Analytics'
import Replay from './pages/Replay'
import Settings from './pages/Settings'
import About from './pages/About'
import Leaderboard from './pages/Leaderboard'

function App() {
  const { dyslexiaMode, highContrast } = useAccessibilityStore()

  // Apply accessibility classes to root
  const rootClasses = [
    dyslexiaMode && 'dyslexia-mode',
    highContrast && 'high-contrast'
  ].filter(Boolean).join(' ')

  return (
    <div className={rootClasses}>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#FFFFFF',
              color: '#2C2925',
              border: '1px solid rgba(200, 195, 185, 0.4)',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
              fontSize: '14px',
              fontFamily: 'Inter, system-ui, sans-serif',
            },
            success: {
              iconTheme: {
                primary: '#5F8F54',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#C4463A',
                secondary: '#fff',
              },
            },
          }}
        />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="practice" element={<Practice />} />
            <Route path="ai-drill" element={<WeakKeyDrill />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="replay" element={<Replay />} />
            <Route path="settings" element={<Settings />} />
            <Route path="about" element={<About />} />
            <Route path="leaderboard" element={<Leaderboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
