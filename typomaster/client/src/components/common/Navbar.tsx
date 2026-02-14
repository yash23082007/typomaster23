import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Keyboard, BarChart2, Users, Settings, Zap, Home, LogIn, LogOut, UserPlus } from 'lucide-react';
import { useUserStore } from '@/store/useUserStore';
import { useAuthStore } from '@/store/useAuthStore';
import { motion } from 'framer-motion';
import clsx from 'clsx';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/practice/standard', label: 'Practice', icon: Keyboard },
  { to: '/practice/weak-keys', label: 'Weak Keys', icon: Zap },
  { to: '/multiplayer', label: 'Multiplayer', icon: Users },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useUserStore();
  const { isAuthenticated, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50">
      {/* Glassmorphism background */}
      <div className="absolute inset-0 bg-dark-950/70 backdrop-blur-xl border-b border-dark-700/30" />
      
      <div className="relative container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center gap-3 group"
          >
            <motion.div 
              className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-accent-primary to-emerald-500 flex items-center justify-center shadow-glow-sm"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Keyboard className="w-5 h-5 text-white" />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-accent-primary to-emerald-500 opacity-0 group-hover:opacity-50 blur-xl transition-opacity duration-300" />
            </motion.div>
            <span className="text-xl font-bold gradient-text">TypoMaster</span>
          </Link>

          {/* Navigation */}
          <div className="hidden md:flex items-center gap-1 bg-dark-900/50 rounded-2xl p-1.5 border border-dark-700/30">
            {navItems.map(({ to, label, icon: Icon }) => {
              const isActive = location.pathname === to || 
                (to !== '/' && location.pathname.startsWith(to));
              
              return (
                <Link
                  key={to}
                  to={to}
                  className="relative"
                >
                  <motion.div
                    className={clsx(
                      'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-300',
                      isActive
                        ? 'text-white'
                        : 'text-dark-400 hover:text-dark-200'
                    )}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="navbar-active"
                        className="absolute inset-0 bg-gradient-to-r from-accent-primary/20 to-emerald-500/20 rounded-xl border border-accent-primary/30"
                        style={{ boxShadow: '0 0 20px rgba(16, 163, 127, 0.2)' }}
                        transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                      />
                    )}
                    <Icon className={clsx('w-4 h-4 relative z-10', isActive && 'text-accent-primary')} />
                    <span className="relative z-10">{label}</span>
                  </motion.div>
                </Link>
              );
            })}
          </div>

          {/* User section */}
          <div className="flex items-center gap-4">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-dark-800/50 rounded-full border border-dark-700/30">
                  <div className="w-2 h-2 rounded-full bg-accent-primary animate-pulse" />
                  <span className="text-sm text-dark-200 font-medium">
                    {user.username}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-3 py-1.5 text-dark-400 hover:text-white transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="text-sm hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/auth"
                  state={{ mode: 'login' }}
                  className="flex items-center gap-2 px-4 py-2 text-dark-300 hover:text-white transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span className="text-sm">Login</span>
                </Link>
                <Link
                  to="/auth"
                  state={{ mode: 'register' }}
                  className="flex items-center gap-2 px-4 py-2 bg-accent-primary hover:bg-accent-primary/80 text-white rounded-xl transition-colors"
                >
                  <UserPlus className="w-4 h-4" />
                  <span className="text-sm">Sign Up</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <div className="relative md:hidden border-t border-dark-700/30 overflow-x-auto scrollbar-hide">
        <div className="absolute inset-0 bg-dark-950/50 backdrop-blur-xl" />
        <div className="relative flex items-center gap-1 px-4 py-2">
          {navItems.map(({ to, label, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={clsx(
                  'flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all duration-300',
                  isActive
                    ? 'bg-accent-primary/20 text-accent-primary border border-accent-primary/30'
                    : 'text-dark-400 hover:text-dark-200'
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
