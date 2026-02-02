/**
 * Gasty Tailwind Preset
 * Glassmorphism design system for the web app
 */

// Inline the color tokens for CommonJS compatibility
const colors = {
  primary: {
    50: '#f5f3ff',
    100: '#ede9fe',
    200: '#ddd6fe',
    300: '#c4b5fd',
    400: '#a78bfa',
    500: '#8b5cf6',
    600: '#7c3aed',
    700: '#6d28d9',
    800: '#5b21b6',
    900: '#4c1d95',
  },
  accent: {
    50: '#ecfeff',
    100: '#cffafe',
    200: '#a5f3fc',
    300: '#67e8f9',
    400: '#22d3ee',
    500: '#06b6d4',
    600: '#0891b2',
    700: '#0e7490',
    800: '#155e75',
    900: '#164e63',
  },
  success: {
    50: '#f0fdf4',
    100: '#dcfce7',
    200: '#bbf7d0',
    300: '#86efac',
    400: '#4ade80',
    500: '#22c55e',
    600: '#16a34a',
    700: '#15803d',
    800: '#166534',
    900: '#14532d',
  },
  danger: {
    50: '#fef2f2',
    100: '#fee2e2',
    200: '#fecaca',
    300: '#fca5a5',
    400: '#f87171',
    500: '#ef4444',
    600: '#dc2626',
    700: '#b91c1c',
    800: '#991b1b',
    900: '#7f1d1d',
  },
  warning: {
    50: '#fffbeb',
    100: '#fef3c7',
    200: '#fde68a',
    300: '#fcd34d',
    400: '#fbbf24',
    500: '#f59e0b',
    600: '#d97706',
    700: '#b45309',
    800: '#92400e',
    900: '#78350f',
  },
  neutral: {
    50: '#f8fafc',
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: colors.primary,
        accent: colors.accent,
        success: colors.success,
        danger: colors.danger,
        warning: colors.warning,
        neutral: colors.neutral,
        income: colors.success,
        expense: colors.danger,
        savings: colors.accent,
        glass: {
          light: 'rgba(255, 255, 255, 0.7)',
          'light-hover': 'rgba(255, 255, 255, 0.8)',
          dark: 'rgba(15, 23, 42, 0.7)',
          'dark-hover': 'rgba(15, 23, 42, 0.8)',
          border: 'rgba(255, 255, 255, 0.2)',
          'border-dark': 'rgba(255, 255, 255, 0.1)',
        },
      },
      backdropBlur: {
        xs: '2px',
        glass: '16px',
        'glass-lg': '24px',
      },
      borderRadius: {
        '2xl': '24px',
        '3xl': '32px',
      },
      boxShadow: {
        'glass-sm': '0 2px 8px rgba(139, 92, 246, 0.1)',
        glass: '0 4px 16px rgba(139, 92, 246, 0.15)',
        'glass-lg': '0 8px 32px rgba(139, 92, 246, 0.2)',
        'glass-xl': '0 16px 48px rgba(139, 92, 246, 0.25)',
        income: '0 4px 16px rgba(34, 197, 94, 0.3)',
        expense: '0 4px 16px rgba(239, 68, 68, 0.3)',
        balance: '0 4px 16px rgba(139, 92, 246, 0.3)',
        premium: '0 2px 8px rgba(245, 158, 11, 0.4)',
      },
      backgroundImage: {
        'gradient-hero': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        'gradient-hero-vibrant': 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',
        'gradient-income': 'linear-gradient(135deg, #22c55e 0%, #06b6d4 100%)',
        'gradient-expense': 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
        'gradient-savings': 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)',
        'gradient-premium': 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)',
        'gradient-bg-light': 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)',
        'gradient-bg-dark': 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',
        'mesh-light': `
          radial-gradient(at 40% 20%, rgba(139, 92, 246, 0.1) 0px, transparent 50%),
          radial-gradient(at 80% 0%, rgba(6, 182, 212, 0.1) 0px, transparent 50%),
          radial-gradient(at 0% 50%, rgba(139, 92, 246, 0.05) 0px, transparent 50%),
          radial-gradient(at 80% 50%, rgba(34, 197, 94, 0.05) 0px, transparent 50%),
          radial-gradient(at 0% 100%, rgba(6, 182, 212, 0.1) 0px, transparent 50%)
        `,
        'mesh-dark': `
          radial-gradient(at 40% 20%, rgba(139, 92, 246, 0.15) 0px, transparent 50%),
          radial-gradient(at 80% 0%, rgba(6, 182, 212, 0.1) 0px, transparent 50%),
          radial-gradient(at 0% 50%, rgba(139, 92, 246, 0.1) 0px, transparent 50%),
          radial-gradient(at 80% 50%, rgba(34, 197, 94, 0.05) 0px, transparent 50%)
        `,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Cal Sans', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'SF Mono', 'monospace'],
      },
      animation: {
        shimmer: 'shimmer 2s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
