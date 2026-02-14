import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface GlitchTextProps {
  children: string;
  className?: string;
  /** Glitch effect colors */
  glitchColors?: {
    primary?: string;
    secondary?: string;
  };
  /** How often the glitch should occur (in ms) */
  glitchInterval?: number;
  /** Duration of each glitch effect (in ms) */
  glitchDuration?: number;
  /** Enable continuous glitch mode */
  continuous?: boolean;
  /** HTML tag to render */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span' | 'p';
}

/**
 * GlitchText - Cyberpunk text effect with periodic glitch animations
 * 
 * Features:
 * - Periodic "glitch" effect that shifts pixels and colors
 * - Configurable timing and colors
 * - Uses CSS clip-path and text-shadow for the effect
 * - Framer Motion for smooth transitions
 * 
 * @example
 * <GlitchText as="h1" className="text-5xl font-bold">
 *   TYPOMASTER
 * </GlitchText>
 */
export const GlitchText: React.FC<GlitchTextProps> = ({
  children,
  className = '',
  glitchColors = {
    primary: '#00f0ff',
    secondary: '#7000ff',
  },
  glitchInterval = 4000,
  glitchDuration = 200,
  continuous = false,
  as: Tag = 'span',
}) => {
  const [isGlitching, setIsGlitching] = useState(false);

  useEffect(() => {
    if (continuous) {
      // Continuous subtle glitch
      const interval = setInterval(() => {
        setIsGlitching(true);
        setTimeout(() => setIsGlitching(false), glitchDuration);
      }, glitchInterval);
      return () => clearInterval(interval);
    } else {
      // Random glitch timing for more organic feel
      const triggerGlitch = () => {
        const randomDelay = glitchInterval + Math.random() * 2000;
        setTimeout(() => {
          setIsGlitching(true);
          setTimeout(() => setIsGlitching(false), glitchDuration);
          triggerGlitch();
        }, randomDelay);
      };
      triggerGlitch();
    }
  }, [continuous, glitchInterval, glitchDuration]);

  const glitchVariants = {
    idle: {
      textShadow: '0 0 0 transparent',
    },
    glitch: {
      textShadow: [
        '0 0 0 transparent',
        `-2px 0 ${glitchColors.primary}, 2px 0 ${glitchColors.secondary}`,
        `2px 0 ${glitchColors.primary}, -2px 0 ${glitchColors.secondary}`,
        `-1px 0 ${glitchColors.secondary}, 1px 0 ${glitchColors.primary}`,
        '0 0 0 transparent',
      ],
      x: [0, -2, 2, -1, 0],
      transition: {
        duration: glitchDuration / 1000,
        times: [0, 0.2, 0.4, 0.7, 1],
      },
    },
  };

  return (
    <span className={`relative inline-block ${className}`}>
      {/* Main text */}
      <motion.span
        className="relative z-10"
        variants={glitchVariants}
        animate={isGlitching ? 'glitch' : 'idle'}
      >
        <Tag className="relative">{children}</Tag>
      </motion.span>

      {/* Glitch layers - only visible during glitch */}
      <AnimatePresence>
        {isGlitching && (
          <>
            {/* Cyan offset layer */}
            <motion.span
              className="absolute inset-0 z-0"
              initial={{ opacity: 0, x: 0 }}
              animate={{ 
                opacity: [0, 0.8, 0], 
                x: [-2, 2, -1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: glitchDuration / 1000 }}
              style={{ 
                color: glitchColors.primary,
                clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 45%)',
              }}
              aria-hidden="true"
            >
              <Tag>{children}</Tag>
            </motion.span>

            {/* Purple offset layer */}
            <motion.span
              className="absolute inset-0 z-0"
              initial={{ opacity: 0, x: 0 }}
              animate={{ 
                opacity: [0, 0.8, 0], 
                x: [2, -2, 1, 0],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: glitchDuration / 1000 }}
              style={{ 
                color: glitchColors.secondary,
                clipPath: 'polygon(0 55%, 100% 55%, 100% 100%, 0 100%)',
              }}
              aria-hidden="true"
            >
              <Tag>{children}</Tag>
            </motion.span>
          </>
        )}
      </AnimatePresence>
    </span>
  );
};

/**
 * GlitchTextHover - Glitch effect on hover only
 */
export const GlitchTextHover: React.FC<Omit<GlitchTextProps, 'continuous' | 'glitchInterval'>> = ({
  children,
  className = '',
  glitchColors = {
    primary: '#00f0ff',
    secondary: '#7000ff',
  },
  as: Tag = 'span',
}) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <span 
      className={`relative inline-block cursor-pointer ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.span
        className="relative z-10"
        animate={isHovered ? {
          textShadow: [
            '0 0 0 transparent',
            `-2px 0 ${glitchColors.primary}, 2px 0 ${glitchColors.secondary}`,
            '0 0 0 transparent',
          ],
          x: [0, -1, 1, 0],
        } : {
          textShadow: '0 0 0 transparent',
          x: 0,
        }}
        transition={{ duration: 0.15, repeat: isHovered ? Infinity : 0 }}
      >
        <Tag>{children}</Tag>
      </motion.span>

      {/* Glitch layers */}
      {isHovered && (
        <>
          <motion.span
            className="absolute inset-0 z-0 opacity-70"
            animate={{ x: [-2, 2, -1, 2, -2] }}
            transition={{ duration: 0.2, repeat: Infinity }}
            style={{ 
              color: glitchColors.primary,
              clipPath: 'polygon(0 0, 100% 0, 100% 35%, 0 35%)',
            }}
            aria-hidden="true"
          >
            <Tag>{children}</Tag>
          </motion.span>
          <motion.span
            className="absolute inset-0 z-0 opacity-70"
            animate={{ x: [2, -2, 1, -2, 2] }}
            transition={{ duration: 0.2, repeat: Infinity }}
            style={{ 
              color: glitchColors.secondary,
              clipPath: 'polygon(0 65%, 100% 65%, 100% 100%, 0 100%)',
            }}
            aria-hidden="true"
          >
            <Tag>{children}</Tag>
          </motion.span>
        </>
      )}
    </span>
  );
};

/**
 * CyberTitle - Full cyberpunk title with glow and glitch
 */
export const CyberTitle: React.FC<{
  children: string;
  className?: string;
  subtitle?: string;
}> = ({ children, className = '', subtitle }) => {
  return (
    <div className={`text-center ${className}`}>
      <GlitchText
        as="h1" 
        className="text-5xl md:text-7xl font-bold tracking-tight bg-gradient-to-r from-neon-primary via-white to-neon-secondary bg-clip-text text-transparent"
        glitchInterval={5000}
      >
        {children}
      </GlitchText>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-4 text-lg text-dark-400"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
};

export default GlitchText;
