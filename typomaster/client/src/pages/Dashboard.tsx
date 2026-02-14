import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Target,
  Brain,
  Zap,
  Trophy,
  Clock,
  TrendingUp,
  Keyboard,
  Users,
  ChevronRight,
  Hand,
  X,
  Laptop,
  GraduationCap,
  Gamepad2,
  PenTool,
} from 'lucide-react';
import { useAuthStore, UserType } from '../store/useAuthStore';

// Onboarding Modal Component
const OnboardingModal = ({ 
  isOpen, 
  onClose, 
  onSelect 
}: { 
  isOpen: boolean; 
  onClose: () => void;
  onSelect: (type: UserType) => void;
}) => {
  const userTypes: { type: UserType; icon: React.ReactNode; label: string; description: string }[] = [
    { 
      type: 'developer', 
      icon: <Laptop className="w-8 h-8" />, 
      label: 'Developer',
      description: 'Code snippets, special characters, syntax-heavy practice'
    },
    { 
      type: 'student', 
      icon: <GraduationCap className="w-8 h-8" />, 
      label: 'Student',
      description: 'Academic texts, essays, note-taking speed'
    },
    { 
      type: 'gamer', 
      icon: <Gamepad2 className="w-8 h-8" />, 
      label: 'Gamer',
      description: 'Quick reactions, chat speed, gaming terminology'
    },
    { 
      type: 'writer', 
      icon: <PenTool className="w-8 h-8" />, 
      label: 'Writer',
      description: 'Long-form content, punctuation, flow'
    },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-gray-800 rounded-2xl p-6 max-w-lg w-full border border-gray-700"
          >
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">Welcome to TypoMaster! 🎉</h2>
                <p className="text-gray-400 mt-1">Tell us about yourself to personalize your experience</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              {userTypes.map(({ type, icon, label, description }) => (
                <button
                  key={type}
                  onClick={() => onSelect(type)}
                  className="p-4 bg-gray-700/50 hover:bg-gray-700 border border-gray-600 hover:border-emerald-500/50 rounded-xl text-left transition-all group"
                >
                  <div className="text-emerald-400 mb-3 group-hover:scale-110 transition-transform">
                    {icon}
                  </div>
                  <h3 className="text-white font-semibold mb-1">{label}</h3>
                  <p className="text-gray-400 text-sm">{description}</p>
                </button>
              ))}
            </div>

            <button
              onClick={onClose}
              className="w-full py-2 text-gray-400 hover:text-white transition-colors text-sm"
            >
              Skip for now
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Finger Health Widget
const FingerHealthWidget = () => {
  // Mock data - would come from analytics
  const fingerHealth = [
    { finger: 'Pinky L', health: 85 },
    { finger: 'Ring L', health: 92 },
    { finger: 'Middle L', health: 95 },
    { finger: 'Index L', health: 88 },
    { finger: 'Index R', health: 90 },
    { finger: 'Middle R', health: 94 },
    { finger: 'Ring R', health: 78 },
    { finger: 'Pinky R', health: 72 },
  ];

  return (
    <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 border border-gray-700">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center">
          <Hand className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h3 className="text-white font-semibold">Finger Health</h3>
          <p className="text-gray-400 text-sm">Accuracy by finger</p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {fingerHealth.map(({ finger, health }) => (
          <div key={finger} className="text-center">
            <div 
              className="w-full h-16 rounded-lg mb-1 flex items-end justify-center"
              style={{ 
                background: `linear-gradient(to top, ${health > 85 ? '#10b981' : health > 70 ? '#f59e0b' : '#ef4444'}20, transparent)` 
              }}
            >
              <div 
                className="w-4 rounded-t transition-all"
                style={{ 
                  height: `${health}%`,
                  backgroundColor: health > 85 ? '#10b981' : health > 70 ? '#f59e0b' : '#ef4444'
                }}
              />
            </div>
            <span className="text-xs text-gray-400">{finger.split(' ')[0]}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

// Smart Drill Recommendation
const SmartDrillWidget = ({ onStartDrill }: { onStartDrill: (mode: string) => void }) => {
  const recommendations = [
    { 
      mode: 'weak-keys', 
      title: 'Weak Key Focus',
      description: 'Practice keys: J, K, U',
      icon: <Target className="w-5 h-5" />,
      color: 'emerald',
    },
    { 
      mode: 'speed-burst', 
      title: 'Speed Burst',
      description: '30 second sprint',
      icon: <Zap className="w-5 h-5" />,
      color: 'yellow',
    },
    { 
      mode: 'code-ninja', 
      title: 'Code Ninja',
      description: 'Programming syntax',
      icon: <Laptop className="w-5 h-5" />,
      color: 'blue',
    },
  ];

  return (
    <div className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 border border-gray-700">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center">
          <Brain className="w-5 h-5 text-emerald-400" />
        </div>
        <div>
          <h3 className="text-white font-semibold">Smart Drills</h3>
          <p className="text-gray-400 text-sm">AI-recommended for you</p>
        </div>
      </div>

      <div className="space-y-3">
        {recommendations.map(({ mode, title, description, icon, color }) => (
          <button
            key={mode}
            onClick={() => onStartDrill(mode)}
            className="w-full p-3 bg-gray-700/50 hover:bg-gray-700 rounded-xl flex items-center gap-3 transition-colors group"
          >
            <div className={`w-10 h-10 bg-${color}-500/20 rounded-lg flex items-center justify-center text-${color}-400`}>
              {icon}
            </div>
            <div className="flex-1 text-left">
              <h4 className="text-white font-medium">{title}</h4>
              <p className="text-gray-400 text-sm">{description}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
          </button>
        ))}
      </div>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    user, 
    preferences,
    showOnboardingModal, 
    setShowOnboardingModal,
    setUserType,
    completeOnboarding,
  } = useAuthStore();

  // Handle onboarding selection
  const handleUserTypeSelect = (type: UserType) => {
    setUserType(type);
    completeOnboarding();
  };

  // Start a drill/practice session
  const handleStartDrill = (mode: string) => {
    navigate(`/practice/${mode}`);
  };

  // Quick actions
  const quickActions = [
    { 
      label: 'Quick Test', 
      icon: <Keyboard className="w-5 h-5" />, 
      action: () => navigate('/practice/quick'),
      color: 'emerald',
    },
    { 
      label: 'Multiplayer', 
      icon: <Users className="w-5 h-5" />, 
      action: () => navigate('/multiplayer'),
      color: 'blue',
    },
    { 
      label: 'Analytics', 
      icon: <TrendingUp className="w-5 h-5" />, 
      action: () => navigate('/analytics'),
      color: 'purple',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-900 p-6">
      {/* Onboarding Modal */}
      <OnboardingModal
        isOpen={showOnboardingModal}
        onClose={() => setShowOnboardingModal(false)}
        onSelect={handleUserTypeSelect}
      />

      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl font-bold text-white mb-2"
          >
            Welcome back, {user?.username || 'Typist'}! 👋
          </motion.h1>
          <p className="text-gray-400">
            {preferences.userType 
              ? `Your personalized ${preferences.userType} dashboard`
              : 'Ready to improve your typing skills?'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {/* Daily Streak */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-gradient-to-br from-orange-500/20 to-red-500/20 rounded-2xl p-6 border border-orange-500/30"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-orange-500/20 rounded-xl flex items-center justify-center">
                <Flame className="w-6 h-6 text-orange-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Daily Streak</p>
                <p className="text-3xl font-bold text-white">{user?.stats.currentStreak || 0}</p>
              </div>
            </div>
            <p className="text-orange-400 text-sm">
              {user?.stats.currentStreak 
                ? `${user.stats.longestStreak} day best!`
                : 'Start your streak today!'}
            </p>
          </motion.div>

          {/* Average WPM */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 border border-gray-700"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center">
                <Zap className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Average WPM</p>
                <p className="text-3xl font-bold text-white">{Math.round(user?.stats.averageWpm || 0)}</p>
              </div>
            </div>
            <p className="text-emerald-400 text-sm">
              Best: {user?.stats.bestWpm || 0} WPM
            </p>
          </motion.div>

          {/* Accuracy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 border border-gray-700"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-500/20 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Accuracy</p>
                <p className="text-3xl font-bold text-white">{Math.round(user?.stats.averageAccuracy || 0)}%</p>
              </div>
            </div>
            <p className="text-blue-400 text-sm">
              {user?.stats.totalSessions || 0} sessions
            </p>
          </motion.div>

          {/* Time Spent */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-gray-800/50 backdrop-blur rounded-2xl p-6 border border-gray-700"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-purple-500/20 rounded-xl flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Time Practiced</p>
                <p className="text-3xl font-bold text-white">
                  {Math.round((user?.stats.totalTimeSpent || 0) / 60)}h
                </p>
              </div>
            </div>
            <p className="text-purple-400 text-sm">
              {user?.stats.totalWordsTyped?.toLocaleString() || 0} words
            </p>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {quickActions.map(({ label, icon, action, color }, index) => (
            <motion.button
              key={label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              onClick={action}
              className={`p-6 bg-${color}-500/10 hover:bg-${color}-500/20 border border-${color}-500/30 rounded-2xl flex items-center gap-4 transition-all group`}
            >
              <div className={`w-14 h-14 bg-${color}-500/20 rounded-xl flex items-center justify-center text-${color}-400 group-hover:scale-110 transition-transform`}>
                {icon}
              </div>
              <span className="text-xl font-semibold text-white">{label}</span>
              <ChevronRight className="w-6 h-6 text-gray-500 ml-auto group-hover:translate-x-1 transition-transform" />
            </motion.button>
          ))}
        </div>

        {/* Widgets Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <SmartDrillWidget onStartDrill={handleStartDrill} />
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.9 }}
          >
            <FingerHealthWidget />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
