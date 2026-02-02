/**
 * Gasty Design System - Glassmorphism Tokens
 *
 * Paleta inspirada en fintech moderna con efectos de cristal.
 * Funciona en modo claro y oscuro.
 */

// ============================================
// COLOR PALETTE
// ============================================

export const colors = {
  // Primary - Vibrant purple/blue gradient base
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

  // Accent - Electric cyan for highlights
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

  // Success - Money green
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

  // Danger - Expense red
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

  // Warning - Caution amber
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

  // Neutral - Slate for text and backgrounds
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
} as const;

// ============================================
// GLASSMORPHISM EFFECTS
// ============================================

export const glass = {
  // Light mode glass surfaces
  light: {
    surface: 'rgba(255, 255, 255, 0.7)',
    surfaceHover: 'rgba(255, 255, 255, 0.8)',
    surfaceActive: 'rgba(255, 255, 255, 0.9)',
    border: 'rgba(255, 255, 255, 0.5)',
    borderSubtle: 'rgba(255, 255, 255, 0.2)',
  },
  // Dark mode glass surfaces
  dark: {
    surface: 'rgba(15, 23, 42, 0.7)',
    surfaceHover: 'rgba(15, 23, 42, 0.8)',
    surfaceActive: 'rgba(15, 23, 42, 0.9)',
    border: 'rgba(255, 255, 255, 0.1)',
    borderSubtle: 'rgba(255, 255, 255, 0.05)',
  },
} as const;

export const blur = {
  none: '0px',
  sm: '4px',
  md: '8px',
  lg: '16px',
  xl: '24px',
  '2xl': '40px',
} as const;

// ============================================
// GRADIENTS
// ============================================

export const gradients = {
  // Hero gradient - main brand identity
  hero: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  heroVibrant: 'linear-gradient(135deg, #8b5cf6 0%, #06b6d4 100%)',

  // Money gradients
  income: 'linear-gradient(135deg, #22c55e 0%, #06b6d4 100%)',
  expense: 'linear-gradient(135deg, #ef4444 0%, #f97316 100%)',
  savings: 'linear-gradient(135deg, #06b6d4 0%, #8b5cf6 100%)',

  // Background gradients (subtle)
  backgroundLight: 'linear-gradient(180deg, #f8fafc 0%, #e2e8f0 100%)',
  backgroundDark: 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)',

  // Card shimmer effect
  shimmer: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.1) 50%, transparent 100%)',

  // Premium/upgrade gradient
  premium: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%)',
} as const;

// ============================================
// SHADOWS
// ============================================

export const shadows = {
  // Glassmorphism shadows (colored glow)
  glass: {
    sm: '0 2px 8px rgba(139, 92, 246, 0.1)',
    md: '0 4px 16px rgba(139, 92, 246, 0.15)',
    lg: '0 8px 32px rgba(139, 92, 246, 0.2)',
    xl: '0 16px 48px rgba(139, 92, 246, 0.25)',
  },
  // Standard elevation shadows
  elevation: {
    1: '0 1px 3px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.06)',
    2: '0 4px 6px rgba(0, 0, 0, 0.1), 0 2px 4px rgba(0, 0, 0, 0.06)',
    3: '0 10px 15px rgba(0, 0, 0, 0.1), 0 4px 6px rgba(0, 0, 0, 0.05)',
    4: '0 20px 25px rgba(0, 0, 0, 0.1), 0 10px 10px rgba(0, 0, 0, 0.04)',
  },
  // Inset shadows for pressed states
  inset: {
    sm: 'inset 0 1px 2px rgba(0, 0, 0, 0.1)',
    md: 'inset 0 2px 4px rgba(0, 0, 0, 0.1)',
  },
} as const;

// ============================================
// SPACING
// ============================================

export const spacing = {
  0: '0px',
  px: '1px',
  0.5: '2px',
  1: '4px',
  1.5: '6px',
  2: '8px',
  2.5: '10px',
  3: '12px',
  3.5: '14px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  11: '44px',
  12: '48px',
  14: '56px',
  16: '64px',
  20: '80px',
  24: '96px',
} as const;

// ============================================
// BORDER RADIUS
// ============================================

export const radii = {
  none: '0px',
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  '2xl': '24px',
  '3xl': '32px',
  full: '9999px',
} as const;

// ============================================
// TYPOGRAPHY
// ============================================

export const fontFamily = {
  sans: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  mono: 'JetBrains Mono, SF Mono, Menlo, monospace',
  display: 'Cal Sans, Inter, sans-serif',
} as const;

export const fontSize = {
  xs: ['12px', { lineHeight: '16px' }],
  sm: ['14px', { lineHeight: '20px' }],
  base: ['16px', { lineHeight: '24px' }],
  lg: ['18px', { lineHeight: '28px' }],
  xl: ['20px', { lineHeight: '28px' }],
  '2xl': ['24px', { lineHeight: '32px' }],
  '3xl': ['30px', { lineHeight: '36px' }],
  '4xl': ['36px', { lineHeight: '40px' }],
  '5xl': ['48px', { lineHeight: '1' }],
  '6xl': ['60px', { lineHeight: '1' }],
} as const;

export const fontWeight = {
  normal: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
} as const;

// ============================================
// ANIMATION
// ============================================

export const animation = {
  duration: {
    fastest: '50ms',
    fast: '100ms',
    normal: '200ms',
    slow: '300ms',
    slower: '500ms',
  },
  easing: {
    linear: 'linear',
    ease: 'ease',
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
    spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  },
} as const;

// ============================================
// SEMANTIC TOKENS (Light/Dark)
// ============================================

export const semanticTokens = {
  light: {
    // Backgrounds
    bgPrimary: colors.neutral[50],
    bgSecondary: colors.neutral[100],
    bgTertiary: colors.neutral[200],
    bgGlass: glass.light.surface,
    bgGlassHover: glass.light.surfaceHover,

    // Text
    textPrimary: colors.neutral[900],
    textSecondary: colors.neutral[600],
    textTertiary: colors.neutral[400],
    textInverse: colors.neutral[50],

    // Borders
    borderDefault: colors.neutral[200],
    borderSubtle: colors.neutral[100],
    borderGlass: glass.light.border,

    // Interactive
    interactive: colors.primary[600],
    interactiveHover: colors.primary[700],
    interactiveActive: colors.primary[800],

    // Status
    incomeColor: colors.success[600],
    incomeBg: colors.success[50],
    expenseColor: colors.danger[600],
    expenseBg: colors.danger[50],
    savingsColor: colors.accent[600],
    savingsBg: colors.accent[50],
  },
  dark: {
    // Backgrounds
    bgPrimary: colors.neutral[950],
    bgSecondary: colors.neutral[900],
    bgTertiary: colors.neutral[800],
    bgGlass: glass.dark.surface,
    bgGlassHover: glass.dark.surfaceHover,

    // Text
    textPrimary: colors.neutral[50],
    textSecondary: colors.neutral[400],
    textTertiary: colors.neutral[500],
    textInverse: colors.neutral[900],

    // Borders
    borderDefault: colors.neutral[700],
    borderSubtle: colors.neutral[800],
    borderGlass: glass.dark.border,

    // Interactive
    interactive: colors.primary[500],
    interactiveHover: colors.primary[400],
    interactiveActive: colors.primary[300],

    // Status
    incomeColor: colors.success[400],
    incomeBg: 'rgba(34, 197, 94, 0.1)',
    expenseColor: colors.danger[400],
    expenseBg: 'rgba(239, 68, 68, 0.1)',
    savingsColor: colors.accent[400],
    savingsBg: 'rgba(6, 182, 212, 0.1)',
  },
} as const;

// ============================================
// COMPONENT PRESETS
// ============================================

export const componentPresets = {
  // Glass card preset
  glassCard: {
    light: {
      background: glass.light.surface,
      backdropFilter: `blur(${blur.lg})`,
      border: `1px solid ${glass.light.border}`,
      borderRadius: radii['2xl'],
      boxShadow: shadows.glass.md,
    },
    dark: {
      background: glass.dark.surface,
      backdropFilter: `blur(${blur.lg})`,
      border: `1px solid ${glass.dark.border}`,
      borderRadius: radii['2xl'],
      boxShadow: shadows.glass.md,
    },
  },

  // Stat card for income/expense/balance
  statCard: {
    income: {
      background: gradients.income,
      color: 'white',
      borderRadius: radii.xl,
      boxShadow: '0 4px 16px rgba(34, 197, 94, 0.3)',
    },
    expense: {
      background: gradients.expense,
      color: 'white',
      borderRadius: radii.xl,
      boxShadow: '0 4px 16px rgba(239, 68, 68, 0.3)',
    },
    balance: {
      background: gradients.heroVibrant,
      color: 'white',
      borderRadius: radii.xl,
      boxShadow: '0 4px 16px rgba(139, 92, 246, 0.3)',
    },
  },

  // Premium badge
  premiumBadge: {
    background: gradients.premium,
    color: colors.neutral[900],
    borderRadius: radii.full,
    fontWeight: fontWeight.semibold,
    boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)',
  },
} as const;

// Type exports
export type Colors = typeof colors;
export type Glass = typeof glass;
export type Gradients = typeof gradients;
export type Shadows = typeof shadows;
export type Spacing = typeof spacing;
export type Radii = typeof radii;
export type SemanticTokens = typeof semanticTokens;
