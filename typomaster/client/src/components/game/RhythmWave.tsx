import { useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';

interface RhythmWaveProps {
  speed: number; // WPM
  isActive: boolean;
  className?: string;
}

export const RhythmWave = ({ speed, isActive, className }: RhythmWaveProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const timeRef = useRef(0);

  // Map WPM to wave properties
  const waveConfig = useMemo(() => {
    // Normalize speed (0-150 WPM typical range)
    const normalizedSpeed = Math.min(speed / 150, 1);
    
    return {
      // Wave frequency increases with speed
      frequency: 0.02 + normalizedSpeed * 0.03,
      // Wave amplitude decreases slightly with speed (smoother typing = calmer wave)
      amplitude: 20 + (1 - normalizedSpeed) * 15,
      // Wave speed increases with typing speed
      waveSpeed: 0.5 + normalizedSpeed * 1.5,
      // Color intensity based on speed
      colorIntensity: 0.3 + normalizedSpeed * 0.7,
    };
  }, [speed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);

    // Animation loop
    const animate = () => {
      if (!isActive) {
        animationRef.current = requestAnimationFrame(animate);
        return;
      }

      const width = canvas.offsetWidth;
      const height = canvas.offsetHeight;
      const centerY = height / 2;

      // Clear canvas with fade effect
      ctx.fillStyle = 'rgba(17, 24, 39, 0.1)';
      ctx.fillRect(0, 0, width, height);

      // Draw multiple wave layers
      const { frequency, amplitude, waveSpeed, colorIntensity } = waveConfig;

      // Background wave (slower, larger)
      drawWave(ctx, {
        width,
        centerY,
        time: timeRef.current * 0.3,
        frequency: frequency * 0.5,
        amplitude: amplitude * 1.2,
        color: `rgba(16, 185, 129, ${colorIntensity * 0.2})`,
        lineWidth: 3,
      });

      // Middle wave
      drawWave(ctx, {
        width,
        centerY,
        time: timeRef.current * 0.5,
        frequency: frequency * 0.8,
        amplitude: amplitude,
        color: `rgba(6, 182, 212, ${colorIntensity * 0.4})`,
        lineWidth: 2,
      });

      // Front wave (fastest, smallest)
      drawWave(ctx, {
        width,
        centerY,
        time: timeRef.current,
        frequency: frequency,
        amplitude: amplitude * 0.8,
        color: `rgba(52, 211, 153, ${colorIntensity * 0.8})`,
        lineWidth: 2,
      });

      // Accent dots at peaks
      if (speed > 30) {
        drawPeakDots(ctx, {
          width,
          centerY,
          time: timeRef.current,
          frequency,
          amplitude: amplitude * 0.8,
          color: `rgba(52, 211, 153, ${colorIntensity})`,
        });
      }

      timeRef.current += waveSpeed * 0.1;
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, waveConfig]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={className}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-16 rounded-xl"
        style={{ background: 'transparent' }}
      />
      
      {/* Speed indicator */}
      <div className="flex items-center justify-center mt-2 gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div 
            className="w-2 h-2 rounded-full transition-colors duration-300"
            style={{ 
              backgroundColor: speed > 60 ? '#10b981' : speed > 30 ? '#06b6d4' : '#6b7280',
              boxShadow: speed > 60 ? '0 0 8px #10b981' : 'none'
            }}
          />
          <span className="text-gray-400">Rhythm</span>
        </div>
        <div className="text-gray-500 text-xs">
          {speed < 30 ? 'Finding your flow...' : 
           speed < 60 ? 'Steady pace' : 
           speed < 90 ? 'Great rhythm!' : 
           'In the zone! 🔥'}
        </div>
      </div>
    </motion.div>
  );
};

// Helper function to draw a wave
function drawWave(
  ctx: CanvasRenderingContext2D,
  config: {
    width: number;
    centerY: number;
    time: number;
    frequency: number;
    amplitude: number;
    color: string;
    lineWidth: number;
  }
) {
  const { width, centerY, time, frequency, amplitude, color, lineWidth } = config;

  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let x = 0; x <= width; x += 2) {
    const y = centerY + Math.sin(x * frequency + time) * amplitude;
    if (x === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }

  ctx.stroke();
}

// Helper function to draw accent dots at wave peaks
function drawPeakDots(
  ctx: CanvasRenderingContext2D,
  config: {
    width: number;
    centerY: number;
    time: number;
    frequency: number;
    amplitude: number;
    color: string;
  }
) {
  const { width, centerY, time, frequency, amplitude, color } = config;

  ctx.fillStyle = color;

  for (let x = 0; x <= width; x += 50) {
    const y = centerY + Math.sin(x * frequency + time) * amplitude;
    const peakness = Math.abs(Math.cos(x * frequency + time));
    
    if (peakness > 0.95) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export default RhythmWave;
