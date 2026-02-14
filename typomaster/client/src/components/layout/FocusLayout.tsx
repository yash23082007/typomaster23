import { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, BarChart3, Settings, Pause, X, Volume2, VolumeX } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

// Focus Mode Context for child components to control the UI
interface FocusModeContextType {
  isFocused: boolean;
  setFocused: (focused: boolean) => void;
  isPaused: boolean;
  setPaused: (paused: boolean) => void;
  exitFocusMode: () => void;
}

const FocusModeContext = createContext<FocusModeContextType>({
  isFocused: false,
  setFocused: () => {},
  isPaused: false,
  setPaused: () => {},
  exitFocusMode: () => {},
});

export const useFocusMode = () => useContext(FocusModeContext);

interface FocusLayoutProps {
  children: React.ReactNode;
}

export const FocusLayout = ({ children }: FocusLayoutProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { preferences } = useAuthStore();
  
  // Focus state - tracks whether user is actively typing
  const [isFocused, setIsFocused] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(preferences.soundEnabled);
  
  // Timeout ref for delayed focus activation
  const [focusTimeout, setFocusTimeout] = useState<NodeJS.Timeout | null>(null);

  // Handle keyboard input to trigger focus mode
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Ignore if in a form field or paused
    if (isPaused) return;
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    
    // Escape key to exit focus mode or show exit confirm
    if (e.key === 'Escape') {
      if (isFocused) {
        setShowExitConfirm(true);
        setIsPaused(true);
      }
      return;
    }

    // Any typing character triggers focus mode
    if (e.key.length === 1 && !e.ctrlKey && !e.altKey && !e.metaKey) {
      if (!isFocused && !focusTimeout) {
        // Set a small delay before activating focus mode
        const timeout = setTimeout(() => {
          setIsFocused(true);
        }, preferences.focusModeDelay);
        setFocusTimeout(timeout);
      }
    }
  }, [isFocused, isPaused, focusTimeout, preferences.focusModeDelay]);

  // Set up keyboard listener
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (focusTimeout) clearTimeout(focusTimeout);
    };
  }, [handleKeyDown, focusTimeout]);

  // Reset focus mode when route changes
  useEffect(() => {
    setIsFocused(false);
    setIsPaused(false);
    setShowExitConfirm(false);
    if (focusTimeout) clearTimeout(focusTimeout);
  }, [location.pathname]);

  // Exit focus mode handler
  const exitFocusMode = useCallback(() => {
    setIsFocused(false);
    setIsPaused(false);
    setShowExitConfirm(false);
    if (focusTimeout) {
      clearTimeout(focusTimeout);
      setFocusTimeout(null);
    }
  }, [focusTimeout]);

  // Confirm exit and navigate away
  const confirmExit = () => {
    exitFocusMode();
    navigate('/dashboard');
  };

  // Cancel exit and resume
  const cancelExit = () => {
    setShowExitConfirm(false);
    setIsPaused(false);
  };

  // Context value
  const contextValue: FocusModeContextType = {
    isFocused,
    setFocused: setIsFocused,
    isPaused,
    setPaused: setIsPaused,
    exitFocusMode,
  };

  return (
    <FocusModeContext.Provider value={contextValue}>
      <div className="min-h-screen bg-dark-950 text-white relative overflow-hidden">
        {/* Animated Ambient Background */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Gradient mesh */}
          <div 
            className="absolute inset-0 opacity-60"
            style={{
              background: `
                radial-gradient(ellipse at 20% 20%, rgba(16, 163, 127, 0.08) 0%, transparent 50%),
                radial-gradient(ellipse at 80% 20%, rgba(84, 54, 218, 0.08) 0%, transparent 50%),
                radial-gradient(ellipse at 40% 60%, rgba(6, 182, 212, 0.06) 0%, transparent 50%),
                radial-gradient(ellipse at 70% 80%, rgba(139, 92, 246, 0.06) 0%, transparent 50%)
              `,
            }}
          />
          
          {/* Floating orbs */}
          <motion.div 
            className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-3xl"
            animate={{ 
              opacity: isFocused ? 0.4 : 0.15,
              scale: isFocused ? 1.2 : 1,
              x: [0, 30, 0],
              y: [0, -20, 0],
            }}
            transition={{ 
              opacity: { duration: 1 },
              scale: { duration: 1 },
              x: { duration: 20, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 15, repeat: Infinity, ease: 'easeInOut' },
            }}
          />
          <motion.div 
            className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-3xl"
            animate={{ 
              opacity: isFocused ? 0.4 : 0.15,
              scale: isFocused ? 1.2 : 1,
              x: [0, -20, 0],
              y: [0, 30, 0],
            }}
            transition={{ 
              opacity: { duration: 1 },
              scale: { duration: 1 },
              x: { duration: 18, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 22, repeat: Infinity, ease: 'easeInOut' },
            }}
          />
          <motion.div 
            className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-cyan-500/5 rounded-full blur-3xl"
            animate={{ 
              opacity: isFocused ? 0.3 : 0.1,
              x: [0, 40, 0],
              y: [0, -30, 0],
            }}
            transition={{ 
              x: { duration: 25, repeat: Infinity, ease: 'easeInOut' },
              y: { duration: 20, repeat: Infinity, ease: 'easeInOut' },
            }}
          />
          
          {/* Grid overlay */}
          <div 
            className="absolute inset-0 opacity-[0.02]"
            style={{
              backgroundImage: `
                linear-gradient(rgba(16, 163, 127, 0.3) 1px, transparent 1px),
                linear-gradient(90deg, rgba(16, 163, 127, 0.3) 1px, transparent 1px)
              `,
              backgroundSize: '100px 100px',
            }}
          />
          
          {/* Vignette */}
          <div 
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse at center, transparent 0%, rgba(10, 10, 15, 0.5) 100%)',
            }}
          />
        </div>

        {/* Top Navigation Bar - fades out during focus */}
        <AnimatePresence>
          {!isFocused && (
            <motion.header
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
            >
              <div className="absolute inset-0 bg-dark-950/70 backdrop-blur-xl border-b border-dark-700/30" />
              <div className="relative max-w-7xl mx-auto flex items-center justify-between">
                {/* Logo and nav */}
                <div className="flex items-center gap-6">
                  <motion.button
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-3 text-gray-400 hover:text-white transition-colors"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Home className="w-5 h-5" />
                    <span className="font-medium">Dashboard</span>
                  </motion.button>
                </div>

                {/* Right actions */}
                <div className="flex items-center gap-2">
                  <motion.button
                    onClick={() => setSoundEnabled(!soundEnabled)}
                    className="p-2.5 text-gray-400 hover:text-white hover:bg-dark-800/50 rounded-xl transition-all"
                    title={soundEnabled ? 'Mute sounds' : 'Enable sounds'}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                  </motion.button>
                  <motion.button
                    onClick={() => navigate('/analytics')}
                    className="p-2.5 text-gray-400 hover:text-white hover:bg-dark-800/50 rounded-xl transition-all"
                    title="View analytics"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <BarChart3 className="w-5 h-5" />
                  </motion.button>
                  <motion.button
                    onClick={() => navigate('/settings')}
                    className="p-2.5 text-gray-400 hover:text-white hover:bg-dark-800/50 rounded-xl transition-all"
                    title="Settings"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Settings className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>
            </motion.header>
          )}
        </AnimatePresence>

        {/* Minimal Focus Mode Header - shows only essential info */}
        <AnimatePresence>
          {isFocused && !isPaused && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="fixed top-4 right-4 z-50"
            >
              <motion.button
                onClick={() => {
                  setShowExitConfirm(true);
                  setIsPaused(true);
                }}
                className="p-3 bg-dark-900/50 backdrop-blur-xl rounded-xl text-gray-400 hover:text-white hover:bg-dark-800/70 border border-dark-700/30 transition-all shadow-lg"
                title="Pause (Esc)"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Pause className="w-5 h-5" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Area */}
        <main 
          className={`relative z-10 min-h-screen flex flex-col items-center justify-center transition-all duration-500 ${
            isFocused ? 'pt-0' : 'pt-20'
          }`}
        >
          {children}
        </main>

        {/* Exit Confirmation Modal */}
        <AnimatePresence>
          {showExitConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-dark-950/80 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 20 }}
                className="card-neon max-w-md w-full mx-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-white">Test Paused</h3>
                  <motion.button
                    onClick={cancelExit}
                    className="p-2 text-gray-400 hover:text-white hover:bg-dark-800/50 rounded-lg transition-all"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <X className="w-5 h-5" />
                  </motion.button>
                </div>
                
                <p className="text-gray-400 mb-6">
                  Your progress will be lost if you exit. Are you sure you want to leave?
                </p>

                <div className="flex gap-3">
                  <motion.button
                    onClick={cancelExit}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-accent-primary to-emerald-500 text-white rounded-xl font-medium shadow-glow transition-all"
                    whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(16, 163, 127, 0.5)' }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Resume Test
                  </motion.button>
                  <motion.button
                    onClick={confirmExit}
                    className="flex-1 px-4 py-3 bg-dark-800 hover:bg-dark-700 text-white rounded-xl font-medium border border-dark-600/50 transition-all"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Exit to Dashboard
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Focus Mode Indicator - animated ring when entering focus */}
        <AnimatePresence>
          {isFocused && !isPaused && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: [0, 1, 0], scale: [0.8, 1.2, 1.5] }}
              transition={{ duration: 1, ease: 'easeOut' }}
              className="fixed inset-0 z-40 pointer-events-none flex items-center justify-center"
            >
              <div className="w-32 h-32 rounded-full border-2 border-accent-primary/30 shadow-glow" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </FocusModeContext.Provider>
  );
};

export default FocusLayout;
