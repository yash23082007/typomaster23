import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  opacity: number;
}

interface FloatingOrb {
  id: number;
  x: string;
  y: string;
  size: number;
  color: string;
  blur: number;
  duration: number;
  delay: number;
}

export const AnimatedBackground = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Generate floating particles
  const particles = useMemo(() => {
    const items: Particle[] = [];
    for (let i = 0; i < 50; i++) {
      items.push({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 1,
        duration: Math.random() * 20 + 15,
        delay: Math.random() * 10,
        opacity: Math.random() * 0.5 + 0.1,
      });
    }
    return items;
  }, []);

  // Generate floating orbs
  const orbs: FloatingOrb[] = useMemo(() => [
    {
      id: 1,
      x: '20%',
      y: '20%',
      size: 600,
      color: 'rgba(16, 163, 127, 0.15)',
      blur: 100,
      duration: 20,
      delay: 0,
    },
    {
      id: 2,
      x: '70%',
      y: '60%',
      size: 500,
      color: 'rgba(84, 54, 218, 0.12)',
      blur: 100,
      duration: 25,
      delay: 2,
    },
    {
      id: 3,
      x: '80%',
      y: '10%',
      size: 400,
      color: 'rgba(6, 182, 212, 0.1)',
      blur: 80,
      duration: 18,
      delay: 4,
    },
    {
      id: 4,
      x: '10%',
      y: '70%',
      size: 450,
      color: 'rgba(139, 92, 246, 0.1)',
      blur: 90,
      duration: 22,
      delay: 1,
    },
    {
      id: 5,
      x: '50%',
      y: '80%',
      size: 350,
      color: 'rgba(236, 72, 153, 0.08)',
      blur: 70,
      duration: 28,
      delay: 3,
    },
  ], []);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Gradient mesh background */}
      <div 
        className="absolute inset-0 opacity-60"
        style={{
          background: `
            radial-gradient(ellipse at 20% 20%, rgba(16, 163, 127, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(84, 54, 218, 0.08) 0%, transparent 50%),
            radial-gradient(ellipse at 40% 60%, rgba(6, 182, 212, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 70% 80%, rgba(139, 92, 246, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 20% 90%, rgba(236, 72, 153, 0.05) 0%, transparent 50%)
          `,
        }}
      />

      {/* Animated floating orbs */}
      {orbs.map((orb) => (
        <motion.div
          key={orb.id}
          className="absolute rounded-full"
          style={{
            left: orb.x,
            top: orb.y,
            width: orb.size,
            height: orb.size,
            background: orb.color,
            filter: `blur(${orb.blur}px)`,
            transform: 'translate(-50%, -50%)',
          }}
          animate={{
            x: [0, 50, -30, 20, 0],
            y: [0, -40, 30, -20, 0],
            scale: [1, 1.1, 0.95, 1.05, 1],
          }}
          transition={{
            duration: orb.duration,
            delay: orb.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Floating particles */}
      <div className="absolute inset-0">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-accent-primary"
            style={{
              left: `${particle.x}%`,
              width: particle.size,
              height: particle.size,
              opacity: particle.opacity,
            }}
            initial={{ y: '100vh' }}
            animate={{ y: '-100vh' }}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
      </div>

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

      {/* Noise texture overlay */}
      <div 
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Vignette effect */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(10, 10, 15, 0.4) 100%)',
        }}
      />
    </div>
  );
};

// Simplified version for performance-critical pages
export const AnimatedBackgroundLite = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      {/* Static gradient mesh */}
      <div className="bg-mesh" />
      
      {/* Vignette */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 0%, rgba(10, 10, 15, 0.5) 100%)',
        }}
      />
    </div>
  );
};

// Glowing cursor trail effect
export const GlowingCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <motion.div
      className="fixed w-64 h-64 pointer-events-none z-50 rounded-full"
      style={{
        background: 'radial-gradient(circle, rgba(16, 163, 127, 0.15) 0%, transparent 70%)',
        filter: 'blur(40px)',
        transform: 'translate(-50%, -50%)',
      }}
      animate={{
        x: position.x,
        y: position.y,
      }}
      transition={{
        type: 'spring',
        stiffness: 500,
        damping: 30,
        mass: 0.5,
      }}
    />
  );
};

export default AnimatedBackground;
