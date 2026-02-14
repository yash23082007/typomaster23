import React from 'react';
import { motion } from 'framer-motion';

interface AuroraBackgroundProps {
  children: React.ReactNode;
  className?: string;
  /** Show noise texture overlay */
  showNoise?: boolean;
  /** Aurora blob colors */
  colors?: {
    primary?: string;
    secondary?: string;
    tertiary?: string;
  };
}

/**
 * AuroraBackground - Full-screen animated background with floating aurora blobs
 * 
 * Features:
 * - Three large colored blobs with heavy blur that float in infinite loops
 * - Deep void black base color (#030304)
 * - Optional cinematic noise/grain texture overlay
 * - Electric Aurora gradient effect (Cyan to Purple)
 * 
 * @example
 * <AuroraBackground>
 *   <main className="relative z-10">
 *     <h1>Your Content Here</h1>
 *   </main>
 * </AuroraBackground>
 */
export const AuroraBackground: React.FC<AuroraBackgroundProps> = ({
  children,
  className = '',
  showNoise = true,
  colors = {
    primary: '#00f0ff',    // Neon Cyan
    secondary: '#7000ff',  // Neon Purple
    tertiary: '#00f0ff',   // Cyan variant
  },
}) => {
  // Blob animation variants for organic floating motion
  const blobVariants = {
    animate: (custom: number) => ({
      x: [0, 30, -20, 40, 0],
      y: [0, -40, 20, -30, 0],
      scale: [1, 1.1, 0.95, 1.05, 1],
      rotate: [0, 90, 180, 270, 360],
      transition: {
        duration: custom,
        repeat: Infinity,
        ease: 'easeInOut',
      },
    }),
  };

  return (
    <div 
      className={`relative min-h-screen overflow-hidden ${className}`}
      style={{
        backgroundColor: '#030304',
      }}
    >
      {/* Aurora Blob Container */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Primary Blob - Cyan, top-left area */}
        <motion.div
          className="absolute w-[600px] h-[600px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${colors.primary}40 0%, transparent 70%)`,
            filter: 'blur(80px)',
            top: '-10%',
            left: '-5%',
          }}
          variants={blobVariants}
          animate="animate"
          custom={15}
        />

        {/* Secondary Blob - Purple, center-right area */}
        <motion.div
          className="absolute w-[700px] h-[700px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${colors.secondary}35 0%, transparent 70%)`,
            filter: 'blur(100px)',
            top: '20%',
            right: '-10%',
          }}
          variants={blobVariants}
          animate="animate"
          custom={20}
        />

        {/* Tertiary Blob - Mixed, bottom-center area */}
        <motion.div
          className="absolute w-[500px] h-[500px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${colors.tertiary}30 0%, ${colors.secondary}20 50%, transparent 70%)`,
            filter: 'blur(90px)',
            bottom: '-5%',
            left: '30%',
          }}
          variants={blobVariants}
          animate="animate"
          custom={18}
        />

        {/* Extra small accent blob */}
        <motion.div
          className="absolute w-[300px] h-[300px] rounded-full"
          style={{
            background: `radial-gradient(circle, ${colors.primary}25 0%, transparent 70%)`,
            filter: 'blur(60px)',
            top: '50%',
            left: '10%',
          }}
          animate={{
            x: [0, 50, -30, 20, 0],
            y: [0, -30, 40, -20, 0],
            opacity: [0.3, 0.6, 0.4, 0.5, 0.3],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </div>

      {/* Gradient Overlay - adds depth */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, #030304 70%)',
        }}
      />

      {/* Subtle vignette effect */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, rgba(3, 3, 4, 0.8) 100%)',
        }}
      />

      {/* Noise/Grain Texture Overlay */}
      {showNoise && (
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.04] mix-blend-overlay"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }}
        />
      )}

      {/* Content Layer */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

/**
 * AuroraBackgroundMinimal - Lighter version for less intensive scenes
 */
export const AuroraBackgroundMinimal: React.FC<AuroraBackgroundProps> = ({
  children,
  className = '',
  showNoise = true,
}) => {
  return (
    <div 
      className={`relative min-h-screen ${className}`}
      style={{
        backgroundColor: '#030304',
      }}
    >
      {/* Single gradient wash */}
      <div 
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 80% 50% at 20% 40%, rgba(0, 240, 255, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse 60% 80% at 80% 60%, rgba(112, 0, 255, 0.06) 0%, transparent 50%)
          `,
        }}
      />

      {/* Animated subtle glow */}
      <motion.div
        className="absolute inset-0"
        animate={{
          opacity: [0.3, 0.5, 0.3],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          background: 'radial-gradient(ellipse at 50% 50%, rgba(0, 240, 255, 0.03) 0%, transparent 60%)',
        }}
      />

      {/* Noise */}
      {showNoise && (
        <div 
          className="absolute inset-0 pointer-events-none opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />
      )}

      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export default AuroraBackground;
