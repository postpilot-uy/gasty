import { createTamagui, createTokens } from 'tamagui';
import { createAnimations } from '@tamagui/animations-react-native';
import { createInterFont } from '@tamagui/font-inter';
import { shorthands } from '@tamagui/shorthands';
import { themes as baseThemes } from '@tamagui/themes';

const animations = createAnimations({
  bouncy: {
    type: 'spring',
    damping: 10,
    mass: 0.9,
    stiffness: 100,
  },
  lazy: {
    type: 'spring',
    damping: 20,
    stiffness: 60,
  },
  quick: {
    type: 'spring',
    damping: 20,
    mass: 1.2,
    stiffness: 250,
  },
  smooth: {
    type: 'timing',
    duration: 300,
  },
});

// Gasty custom color palette
const gastyColors = {
  // Primary - Vibrant purple
  primary50: '#f5f3ff',
  primary100: '#ede9fe',
  primary200: '#ddd6fe',
  primary300: '#c4b5fd',
  primary400: '#a78bfa',
  primary500: '#8b5cf6',
  primary600: '#7c3aed',
  primary700: '#6d28d9',
  primary800: '#5b21b6',
  primary900: '#4c1d95',

  // Accent - Cyan
  accent400: '#22d3ee',
  accent500: '#06b6d4',
  accent600: '#0891b2',

  // Success - Money green
  success400: '#4ade80',
  success500: '#22c55e',
  success600: '#16a34a',

  // Danger - Expense red
  danger400: '#f87171',
  danger500: '#ef4444',
  danger600: '#dc2626',

  // Warning
  warning400: '#fbbf24',
  warning500: '#f59e0b',

  // Glass surfaces
  glassLight: 'rgba(255, 255, 255, 0.7)',
  glassLightHover: 'rgba(255, 255, 255, 0.85)',
  glassDark: 'rgba(15, 23, 42, 0.7)',
  glassDarkHover: 'rgba(15, 23, 42, 0.85)',
  glassBorder: 'rgba(255, 255, 255, 0.2)',
  glassBorderDark: 'rgba(255, 255, 255, 0.1)',
};

// Custom tokens
const tokens = createTokens({
  color: {
    ...gastyColors,
    white: '#ffffff',
    black: '#000000',
  },
  space: {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    9: 36,
    10: 40,
    true: 16,
  },
  size: {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    7: 28,
    8: 32,
    9: 36,
    10: 40,
    true: 16,
  },
  radius: {
    0: 0,
    1: 4,
    2: 8,
    3: 12,
    4: 16,
    5: 20,
    6: 24,
    true: 12,
  },
  zIndex: {
    0: 0,
    1: 100,
    2: 200,
    3: 300,
    4: 400,
    5: 500,
  },
});

// Custom themes
const themes = {
  ...baseThemes,
  light: {
    ...baseThemes.light,
    // Override with Gasty colors
    background: '#f8fafc',
    backgroundHover: '#f1f5f9',
    backgroundPress: '#e2e8f0',
    backgroundFocus: '#f1f5f9',
    color: '#0f172a',
    colorHover: '#1e293b',
    colorPress: '#334155',
    borderColor: '#e2e8f0',
    borderColorHover: '#cbd5e1',

    // Gasty semantic colors
    primary: gastyColors.primary600,
    primaryHover: gastyColors.primary700,
    accent: gastyColors.accent500,
    success: gastyColors.success500,
    danger: gastyColors.danger500,
    warning: gastyColors.warning500,

    // Glass
    glass: gastyColors.glassLight,
    glassHover: gastyColors.glassLightHover,
    glassBorder: gastyColors.glassBorder,
  },
  dark: {
    ...baseThemes.dark,
    background: '#020617',
    backgroundHover: '#0f172a',
    backgroundPress: '#1e293b',
    backgroundFocus: '#0f172a',
    color: '#f8fafc',
    colorHover: '#e2e8f0',
    colorPress: '#cbd5e1',
    borderColor: '#1e293b',
    borderColorHover: '#334155',

    // Gasty semantic colors
    primary: gastyColors.primary500,
    primaryHover: gastyColors.primary400,
    accent: gastyColors.accent400,
    success: gastyColors.success400,
    danger: gastyColors.danger400,
    warning: gastyColors.warning400,

    // Glass
    glass: gastyColors.glassDark,
    glassHover: gastyColors.glassDarkHover,
    glassBorder: gastyColors.glassBorderDark,
  },
};

const headingFont = createInterFont({
  size: {
    6: 15,
    7: 18,
    8: 21,
    9: 28,
    10: 38,
  },
  weight: {
    6: '600',
    7: '700',
    8: '700',
    9: '800',
    10: '900',
  },
});

const bodyFont = createInterFont(
  {
    size: {
      1: 12,
      2: 14,
      3: 15,
      4: 16,
      5: 18,
    },
  },
  { sizeLineHeight: (size) => size + 6 }
);

export const config = createTamagui({
  animations,
  themes,
  tokens,
  shorthands,
  fonts: {
    heading: headingFont,
    body: bodyFont,
  },
  defaultFont: 'body',
  media: {
    xs: { maxWidth: 660 },
    sm: { maxWidth: 800 },
    md: { maxWidth: 1020 },
    lg: { maxWidth: 1280 },
    xl: { maxWidth: 1420 },
    xxl: { maxWidth: 1600 },
    gtXs: { minWidth: 660 + 1 },
    gtSm: { minWidth: 800 + 1 },
    gtMd: { minWidth: 1020 + 1 },
    gtLg: { minWidth: 1280 + 1 },
    short: { maxHeight: 820 },
    tall: { minHeight: 820 },
    hoverNone: { hover: 'none' },
    pointerCoarse: { pointer: 'coarse' },
  },
});

export default config;

export type AppConfig = typeof config;

declare module 'tamagui' {
  interface TamaguiCustomConfig extends AppConfig {}
}
