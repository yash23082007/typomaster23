import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Keyboard, 
  Zap, 
  Users, 
  BarChart3, 
  ArrowRight,
  Brain,
  Target,
  Star,
  ChevronDown
} from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';
import { TypingCanvas } from '../components/game/TypingCanvas';
import { RhythmWave } from '../components/game/RhythmWave';
import { AnimatedBackground, GlowingCursor } from '../components/common/AnimatedBackground';

// Sample texts for instant typing test
const SAMPLE_TEXTS = [
  "The quick brown fox jumps over the lazy dog. Practice makes perfect when learning to type.",
  "Programming is the art of telling a computer what to do. Every keystroke brings you closer to mastery.",
  "In the world of typing, speed and accuracy dance together like partners in perfect harmony.",
  "Code flows from your fingertips like water, each character a stepping stone to digital creation.",
];

interface TestResults {
  wpm: number;
  accuracy: number;
  consistency: number;
  time: number;
  errorKeys: string[];
}

const LandingPage = () => {
  const navigate = useNavigate();
  const { addGuestSession, setGuestMode } = useAuthStore();
  
  // Test state
  const [testState, setTestState] = useState<'idle' | 'typing' | 'completed'>('idle');
  const [currentText] = useState(() => SAMPLE_TEXTS[Math.floor(Math.random() * SAMPLE_TEXTS.length)]);
  const [results, setResults] = useState<TestResults | null>(null);
  const [typingSpeed, setTypingSpeed] = useState(0);

  // Handle test start
  const handleTestStart = useCallback(() => {
    setTestState('typing');
    setGuestMode(true);
  }, [setGuestMode]);

  // Handle test completion
  const handleTestComplete = useCallback((testResults: TestResults) => {
    setTestState('completed');
    setResults(testResults);
    addGuestSession(testResults.wpm, testResults.accuracy);
  }, [addGuestSession]);

  // Handle typing progress for rhythm wave
  const handleTypingProgress = useCallback((wpm: number) => {
    setTypingSpeed(wpm);
  }, []);

  // Navigate to dashboard
  const handleContinueToDashboard = () => {
    navigate('/dashboard');
  };

  // Restart test
  const handleRestartTest = () => {
    setTestState('idle');
    setResults(null);
  };

  return (
    <div className="min-h-screen bg-dark-950 relative overflow-hidden">
      {/* Animated Background */}
      <AnimatedBackground />
      <GlowingCursor />
      
      {/* Hero Section with Instant Test */}
      <section className="relative min-h-screen flex flex-col">
        {/* Minimal Header - fades during typing */}
        <motion.header 
          className="relative z-20 px-6 py-4"
          animate={{ 
            opacity: testState === 'typing' ? 0 : 1,
            y: testState === 'typing' ? -20 : 0 
          }}
          transition={{ duration: 0.3 }}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <motion.div 
              className="flex items-center gap-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div 
                className="w-12 h-12 bg-gradient-to-br from-accent-primary via-emerald-400 to-cyan-400 rounded-xl flex items-center justify-center shadow-glow"
                whileHover={{ scale: 1.05, rotate: 5 }}
                whileTap={{ scale: 0.95 }}
              >
                <Keyboard className="w-6 h-6 text-white" />
              </motion.div>
              <span className="text-2xl font-bold gradient-text">TypoMaster</span>
            </motion.div>
            
            <motion.nav 
              className="flex items-center gap-4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <motion.button
                onClick={() => navigate('/auth', { state: { mode: 'login' } })}
                className="px-4 py-2 text-gray-300 hover:text-white transition-colors font-medium"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Sign In
              </motion.button>
              <motion.button
                onClick={() => navigate('/auth', { state: { mode: 'register' } })}
                className="px-5 py-2.5 bg-gradient-to-r from-accent-primary to-emerald-500 text-white rounded-xl font-medium shadow-glow transition-all duration-300"
                whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(16, 163, 127, 0.5)' }}
                whileTap={{ scale: 0.98 }}
              >
                Sign Up
              </motion.button>
            </motion.nav>
          </div>
        </motion.header>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 relative z-10">
          {/* Title - fades during typing */}
          <motion.div 
            className="text-center mb-12"
            animate={{ 
              opacity: testState === 'typing' ? 0 : 1,
              scale: testState === 'typing' ? 0.95 : 1,
              y: testState === 'typing' ? -30 : 0
            }}
            transition={{ duration: 0.4 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
                Type{' '}
                <span className="relative inline-block">
                  <span className="gradient-text">Smarter</span>
                  <motion.span
                    className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-accent-primary to-cyan-400 rounded-full"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                  />
                </span>
              </h1>
              <motion.p 
                className="text-xl text-gray-400 max-w-2xl mx-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                AI-powered typing practice that adapts to your weaknesses. 
                Start typing below — no signup required.
              </motion.p>
            </motion.div>
          </motion.div>

          {/* Typing Canvas - Always visible and ready */}
          <motion.div 
            className="w-full max-w-4xl relative"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <div className="card-glow p-8">
              <TypingCanvas
                text={currentText}
                onStart={handleTestStart}
                onComplete={handleTestComplete}
                onProgress={handleTypingProgress}
                isActive={testState !== 'completed'}
                showInstructions={testState === 'idle'}
              />
            </div>

            {/* Rhythm Wave Visualizer - shows during typing */}
            <AnimatePresence>
              {testState === 'typing' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="mt-6"
                >
                  <RhythmWave speed={typingSpeed} isActive={testState === 'typing'} />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Results Card */}
          <AnimatePresence>
            {testState === 'completed' && results && (
              <motion.div
                initial={{ opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 40, scale: 0.95 }}
                className="mt-8 w-full max-w-2xl"
              >
                <div className="card-neon overflow-hidden">
                  {/* Basic Results - Always visible */}
                  <div className="p-8">
                    <motion.h3 
                      className="text-2xl font-bold text-white mb-8 text-center flex items-center justify-center gap-3"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      <motion.span
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                      >
                        🎉
                      </motion.span>
                      Test Complete!
                    </motion.h3>
                    
                    <div className="grid grid-cols-3 gap-6 mb-8">
                      <ResultCard 
                        label="Speed" 
                        value={`${results.wpm}`} 
                        unit="WPM"
                        icon={<Zap className="w-5 h-5" />}
                        color="emerald"
                        delay={0.3}
                      />
                      <ResultCard 
                        label="Accuracy" 
                        value={`${results.accuracy.toFixed(1)}`} 
                        unit="%"
                        icon={<Target className="w-5 h-5" />}
                        color="blue"
                        delay={0.4}
                      />
                      <ResultCard 
                        label="Time" 
                        value={`${results.time}`} 
                        unit="sec"
                        icon={<BarChart3 className="w-5 h-5" />}
                        color="purple"
                        delay={0.5}
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4">
                      <motion.button
                        onClick={handleRestartTest}
                        className="flex-1 px-5 py-3.5 bg-dark-800 hover:bg-dark-700 text-white rounded-xl font-medium transition-all duration-300 border border-dark-600/50 hover:border-dark-500"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Try Again
                      </motion.button>
                      <motion.button
                          onClick={handleContinueToDashboard}
                          className="flex-1 px-5 py-3.5 bg-gradient-to-r from-accent-primary to-emerald-500 text-white rounded-xl font-medium transition-all shadow-glow flex items-center justify-center gap-2"
                          whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(16, 163, 127, 0.5)' }}
                          whileTap={{ scale: 0.98 }}
                        >
                          View Dashboard
                          <ArrowRight className="w-4 h-4" />
                        </motion.button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Scroll indicator */}
          <AnimatePresence>
            {testState === 'idle' && (
              <motion.div
                className="absolute bottom-8 left-1/2 -translate-x-1/2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ delay: 1 }}
              >
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="flex flex-col items-center gap-2 text-gray-500"
                >
                  <span className="text-sm">Scroll to explore</span>
                  <ChevronDown className="w-5 h-5" />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Features Section - visible when not typing */}
      <AnimatePresence>
        {testState !== 'typing' && (
          <motion.section 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 py-24 px-6"
          >
            <div className="max-w-6xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="text-center mb-16"
              >
                <h2 className="text-4xl font-bold text-white mb-4">
                  Why{' '}
                  <span className="gradient-text">TypoMaster</span>?
                </h2>
                <p className="text-gray-400 max-w-2xl mx-auto text-lg">
                  More than just a typing test. A complete system designed to make you faster.
                </p>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-8">
                <FeatureCard
                  icon={<Brain className="w-7 h-7" />}
                  title="AI Smart Drills"
                  description="Automatically generates practice exercises targeting your specific weak keys."
                  color="purple"
                  index={0}
                />
                <FeatureCard
                  icon={<Users className="w-7 h-7" />}
                  title="Real-time Racing"
                  description="Challenge friends or random opponents in live typing races."
                  color="blue"
                  index={1}
                />
                <FeatureCard
                  icon={<BarChart3 className="w-7 h-7" />}
                  title="Deep Analytics"
                  description="Track your progress with detailed statistics and heatmaps."
                  color="emerald"
                  index={2}
                />
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
      
      {/* Stats Section */}
      <AnimatePresence>
        {testState !== 'typing' && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 py-20 px-6"
          >
            <div className="max-w-4xl mx-auto">
              <div className="card-glow p-10">
                <div className="grid grid-cols-3 gap-8 text-center">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                  >
                    <div className="text-4xl font-bold gradient-text mb-2">10K+</div>
                    <div className="text-gray-400">Active Users</div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                  >
                    <div className="text-4xl font-bold gradient-text-purple mb-2">1M+</div>
                    <div className="text-gray-400">Tests Completed</div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                  >
                    <div className="text-4xl font-bold gradient-text mb-2">30%</div>
                    <div className="text-gray-400">Avg. Improvement</div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

// Result Card Component
const ResultCard = ({ 
  label, 
  value, 
  unit, 
  icon, 
  color,
  delay = 0
}: { 
  label: string; 
  value: string; 
  unit: string; 
  icon: React.ReactNode;
  color: 'emerald' | 'blue' | 'purple';
  delay?: number;
}) => {
  const colorClasses = {
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-glow-sm',
    blue: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20 shadow-glow-cyan',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20 shadow-glow-purple',
  };

  const gradients = {
    emerald: 'from-emerald-400 to-cyan-400',
    blue: 'from-cyan-400 to-blue-400',
    purple: 'from-purple-400 to-pink-400',
  };

  return (
    <motion.div 
      className="bg-dark-900/50 rounded-2xl p-5 text-center border border-dark-700/30 backdrop-blur-sm"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <motion.div 
        className={`w-12 h-12 rounded-xl ${colorClasses[color]} border flex items-center justify-center mx-auto mb-3`}
        whileHover={{ scale: 1.1 }}
      >
        {icon}
      </motion.div>
      <motion.div 
        className={`text-3xl font-bold bg-gradient-to-r ${gradients[color]} bg-clip-text text-transparent`}
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ delay: delay + 0.1, type: 'spring', stiffness: 200 }}
      >
        {value}
        <span className="text-base font-normal text-gray-400 ml-1">{unit}</span>
      </motion.div>
      <div className="text-sm text-gray-400 mt-1">{label}</div>
    </motion.div>
  );
};

// Feature Card Component
const FeatureCard = ({ 
  icon, 
  title, 
  description, 
  color,
  index = 0
}: { 
  icon: React.ReactNode; 
  title: string; 
  description: string;
  color: 'emerald' | 'blue' | 'purple';
  index?: number;
}) => {
  const colorClasses = {
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 group-hover:shadow-glow-sm',
    blue: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20 group-hover:shadow-glow-cyan',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-500/20 group-hover:shadow-glow-purple',
  };

  return (
    <motion.div 
      className="group card-hover"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.15, duration: 0.5 }}
      whileHover={{ y: -8 }}
    >
      <motion.div 
        className={`w-14 h-14 rounded-xl ${colorClasses[color]} border flex items-center justify-center mb-5 transition-all duration-300`}
        whileHover={{ scale: 1.1, rotate: 5 }}
      >
        {icon}
      </motion.div>
      <h3 className="text-xl font-semibold text-white mb-3 group-hover:gradient-text transition-all duration-300">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </motion.div>
  );
};

export default LandingPage;
