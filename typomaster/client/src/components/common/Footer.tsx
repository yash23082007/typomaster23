import { Github, Heart, Keyboard, Twitter, Mail } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="relative border-t border-dark-700/30 py-12 mt-auto">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-dark-950 to-transparent opacity-50" />
      
      <div className="relative container mx-auto px-4 max-w-7xl">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-accent-primary to-emerald-500 rounded-xl flex items-center justify-center shadow-glow-sm">
                <Keyboard className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">TypoMaster</span>
            </Link>
            <p className="text-dark-400 text-sm leading-relaxed max-w-sm">
              AI-powered typing practice platform with real-time analytics, 
              multiplayer racing, and intelligent weakness detection.
            </p>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { to: '/practice', label: 'Practice' },
                { to: '/multiplayer', label: 'Multiplayer' },
                { to: '/analytics', label: 'Analytics' },
                { to: '/settings', label: 'Settings' },
              ].map((link) => (
                <li key={link.to}>
                  <Link 
                    to={link.to}
                    className="text-dark-400 hover:text-accent-primary text-sm transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Connect */}
          <div>
            <h4 className="text-white font-semibold mb-4">Connect</h4>
            <div className="flex items-center gap-3">
              <motion.a
                href="https://github.com/yourusername/typomaster"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-dark-800/50 hover:bg-dark-700/50 border border-dark-700/30 rounded-xl text-dark-400 hover:text-white transition-all"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Github className="w-5 h-5" />
              </motion.a>
              <motion.a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 bg-dark-800/50 hover:bg-dark-700/50 border border-dark-700/30 rounded-xl text-dark-400 hover:text-white transition-all"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Twitter className="w-5 h-5" />
              </motion.a>
              <motion.a
                href="mailto:contact@typomaster.dev"
                className="p-2.5 bg-dark-800/50 hover:bg-dark-700/50 border border-dark-700/30 rounded-xl text-dark-400 hover:text-white transition-all"
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
              >
                <Mail className="w-5 h-5" />
              </motion.a>
            </div>
          </div>
        </div>
        
        {/* Bottom bar */}
        <div className="pt-8 border-t border-dark-700/30">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <motion.div 
              className="flex items-center gap-2 text-sm text-dark-400"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <span>Built with</span>
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
              >
                <Heart className="w-4 h-4 text-red-500 fill-red-500" />
              </motion.div>
              <span>for typists who want to level up</span>
            </motion.div>

            <span className="text-dark-500 text-sm">
              © {new Date().getFullYear()} TypoMaster. All rights reserved.
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
