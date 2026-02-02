import type { Config } from 'tailwindcss';
import gastyPreset from '@gasty/design-system/tailwind.preset';

const config: Config = {
  presets: [gastyPreset],
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {},
  },
  plugins: [],
};

export default config;
