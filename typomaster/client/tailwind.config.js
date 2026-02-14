/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Holo-Glass Cyberpunk Design System
        void: '#030304',
        glass: 'rgba(255, 255, 255, 0.05)',
        'glass-border': 'rgba(255, 255, 255, 0.08)',
        'glass-hover': 'rgba(255, 255, 255, 0.1)',
        'neon-primary': '#00f0ff',
        'neon-secondary': '#7000ff',
        
        // Legacy colors preserved
        dark: {
          50: '#f7f7f8',
          100: '#ececf1',
          200: '#d9d9e3',
          300: '#c5c5d2',
          400: '#acacbe',
          500: '#8e8ea0',
          600: '#565869',
          700: '#40414f',
          800: '#343541',
          900: '#202123',
          950: '#0d0d0f',
        },
        accent: {
          primary: '#10a37f',
          secondary: '#5436da',
          tertiary: '#06b6d4',
          correct: '#22c55e',
          error: '#ef4444',
          warning: '#f59e0b',
        },
        neon: {
          cyan: '#00fff5',
          purple: '#bf00ff',
          pink: '#ff00aa',
          green: '#00ff88',
          blue: '#0088ff',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        dyslexic: ['OpenDyslexic', 'Comic Sans MS', 'sans-serif'],
      },
      animation: {
        'cursor-blink': 'blink 1s ease-in-out infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-down': 'slideDown 0.3s ease-out',
        'slide-left': 'slideLeft 0.3s ease-out',
        'slide-right': 'slideRight 0.3s ease-out',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'pulse-neon': 'pulseNeon 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-slow': 'float 8s ease-in-out infinite',
        'float-slower': 'float 10s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'shimmer': 'shimmer 2.5s linear infinite',
        'gradient-shift': 'gradientShift 8s ease infinite',
        'gradient-x': 'gradientX 3s ease infinite',
        'spin-slow': 'spin 8s linear infinite',
        'spin-slower': 'spin 12s linear infinite',
        'bounce-soft': 'bounceSoft 2s ease-in-out infinite',
        'scale-pulse': 'scalePulse 2s ease-in-out infinite',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'typing': 'typing 3.5s steps(40, end)',
        'border-flow': 'borderFlow 4s linear infinite',
        'spotlight': 'spotlight 4s ease-in-out infinite',
        'morph': 'morph 8s ease-in-out infinite',
        'particle-float': 'particleFloat 20s linear infinite',
        // Holo-Glass Cyberpunk Animations
        'blob-bounce': 'blobBounce 7s infinite ease-in-out',
        'blob-bounce-delay': 'blobBounce 7s infinite ease-in-out 2s',
        'blob-bounce-slow': 'blobBounce 10s infinite ease-in-out 4s',
        'shimmer-slide': 'shimmerSlide 8s linear infinite',
        'aurora-drift': 'auroraDrift 15s ease-in-out infinite',
        'glitch': 'glitch 0.2s ease-in-out',
        'noise-grain': 'noiseGrain 0.5s steps(10) infinite',
      },
      keyframes: {
        // Holo-Glass Cyberpunk Keyframes
        blobBounce: {
          '0%, 100%': { 
            transform: 'translate(0, 0) scale(1)',
            opacity: '0.6',
          },
          '25%': { 
            transform: 'translate(20px, -30px) scale(1.1)',
            opacity: '0.8',
          },
          '50%': { 
            transform: 'translate(-20px, 20px) scale(0.9)',
            opacity: '0.5',
          },
          '75%': { 
            transform: 'translate(30px, 10px) scale(1.05)',
            opacity: '0.7',
          },
        },
        shimmerSlide: {
          '0%': { 
            backgroundPosition: '-200% 0',
            opacity: '0.5',
          },
          '50%': {
            opacity: '1',
          },
          '100%': { 
            backgroundPosition: '200% 0',
            opacity: '0.5',
          },
        },
        auroraDrift: {
          '0%, 100%': { 
            transform: 'translate(0, 0) rotate(0deg)',
            filter: 'blur(80px)',
          },
          '33%': { 
            transform: 'translate(30px, -50px) rotate(120deg)',
            filter: 'blur(100px)',
          },
          '66%': { 
            transform: 'translate(-20px, 20px) rotate(240deg)',
            filter: 'blur(70px)',
          },
        },
        glitch: {
          '0%': { 
            transform: 'translate(0)',
            textShadow: '0 0 0 transparent',
          },
          '20%': { 
            transform: 'translate(-2px, 2px)',
            textShadow: '-2px 0 #00f0ff, 2px 0 #7000ff',
          },
          '40%': { 
            transform: 'translate(2px, -2px)',
            textShadow: '2px 0 #00f0ff, -2px 0 #7000ff',
          },
          '60%': { 
            transform: 'translate(-1px, 1px)',
            textShadow: '-1px 0 #7000ff, 1px 0 #00f0ff',
          },
          '80%': { 
            transform: 'translate(1px, -1px)',
            textShadow: '1px 0 #7000ff, -1px 0 #00f0ff',
          },
          '100%': { 
            transform: 'translate(0)',
            textShadow: '0 0 0 transparent',
          },
        },
        noiseGrain: {
          '0%, 100%': { transform: 'translate(0, 0)' },
          '10%': { transform: 'translate(-5%, -10%)' },
          '20%': { transform: 'translate(-15%, 5%)' },
          '30%': { transform: 'translate(7%, -25%)' },
          '40%': { transform: 'translate(-5%, 25%)' },
          '50%': { transform: 'translate(-15%, 10%)' },
          '60%': { transform: 'translate(15%, 0%)' },
          '70%': { transform: 'translate(0%, 15%)' },
          '80%': { transform: 'translate(3%, 35%)' },
          '90%': { transform: 'translate(-10%, 10%)' },
        },
        blink: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0 },
        },
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: 0, transform: 'translateY(-20px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        slideLeft: {
          '0%': { opacity: 0, transform: 'translateX(20px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        slideRight: {
          '0%': { opacity: 0, transform: 'translateX(-20px)' },
          '100%': { opacity: 1, transform: 'translateX(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 5px rgba(16, 163, 127, 0.5)' },
          '50%': { boxShadow: '0 0 30px rgba(16, 163, 127, 0.8), 0 0 60px rgba(16, 163, 127, 0.4)' },
        },
        pulseNeon: {
          '0%, 100%': { 
            boxShadow: '0 0 5px currentColor, 0 0 10px currentColor',
            filter: 'brightness(1)',
          },
          '50%': { 
            boxShadow: '0 0 20px currentColor, 0 0 40px currentColor, 0 0 60px currentColor',
            filter: 'brightness(1.2)',
          },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-20px) rotate(2deg)' },
        },
        glow: {
          '0%': { filter: 'brightness(1) drop-shadow(0 0 5px currentColor)' },
          '100%': { filter: 'brightness(1.2) drop-shadow(0 0 20px currentColor)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        gradientX: {
          '0%, 100%': { backgroundSize: '200% 200%', backgroundPosition: 'left center' },
          '50%': { backgroundSize: '200% 200%', backgroundPosition: 'right center' },
        },
        bounceSoft: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        scalePulse: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.05)' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        typing: {
          'from': { width: '0' },
          'to': { width: '100%' },
        },
        borderFlow: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        spotlight: {
          '0%, 100%': { opacity: 0.5, transform: 'scale(1)' },
          '50%': { opacity: 1, transform: 'scale(1.2)' },
        },
        morph: {
          '0%, 100%': { borderRadius: '60% 40% 30% 70% / 60% 30% 70% 40%' },
          '50%': { borderRadius: '30% 60% 70% 40% / 50% 60% 30% 60%' },
        },
        particleFloat: {
          '0%': { transform: 'translateY(100vh) rotate(0deg)', opacity: 0 },
          '10%': { opacity: 1 },
          '90%': { opacity: 1 },
          '100%': { transform: 'translateY(-100vh) rotate(720deg)', opacity: 0 },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'gradient-mesh': 'linear-gradient(135deg, var(--tw-gradient-stops))',
        'noise': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
      },
      boxShadow: {
        'neon-sm': '0 0 5px currentColor, 0 0 10px currentColor',
        'neon': '0 0 10px currentColor, 0 0 20px currentColor, 0 0 40px currentColor',
        'neon-lg': '0 0 20px currentColor, 0 0 40px currentColor, 0 0 60px currentColor, 0 0 80px currentColor',
        'inner-glow': 'inset 0 0 20px rgba(16, 163, 127, 0.3)',
        'glow-sm': '0 0 10px rgba(16, 163, 127, 0.5)',
        'glow': '0 0 20px rgba(16, 163, 127, 0.5), 0 0 40px rgba(16, 163, 127, 0.3)',
        'glow-lg': '0 0 30px rgba(16, 163, 127, 0.5), 0 0 60px rgba(16, 163, 127, 0.3), 0 0 90px rgba(16, 163, 127, 0.2)',
        'glow-purple': '0 0 20px rgba(139, 92, 246, 0.5), 0 0 40px rgba(139, 92, 246, 0.3)',
        'glow-cyan': '0 0 20px rgba(6, 182, 212, 0.5), 0 0 40px rgba(6, 182, 212, 0.3)',
        // Holo-Glass Cyberpunk Shadows
        'glass': '0 8px 32px rgba(0, 0, 0, 0.4)',
        'glass-hover': '0 8px 32px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.1)',
        'neon-glow-cyan': '0 0 20px rgba(0, 240, 255, 0.5), 0 0 40px rgba(0, 240, 255, 0.3), 0 0 60px rgba(0, 240, 255, 0.1)',
        'neon-glow-purple': '0 0 20px rgba(112, 0, 255, 0.5), 0 0 40px rgba(112, 0, 255, 0.3), 0 0 60px rgba(112, 0, 255, 0.1)',
        'spotlight': '0 0 60px 30px rgba(0, 240, 255, 0.15)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
}
