import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}', './components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0B0C',
        'ink-2': '#141416',
        'ink-3': '#1E1E21',
        paper: '#ECE6DA',
        'paper-2': '#E1D9CA',
        signal: '#FF2A1F',
        blood: '#8E0F0A',
        bone: '#B8AF9F',
        // legacy aliases kept so any older markup still resolves
        line: '#2A2A2E',
        cyan: '#7FE3D6',
      },
      fontFamily: {
        display: ['"Archivo Variable"', 'Archivo', 'Impact', 'sans-serif'],
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono Variable"', 'ui-monospace', 'monospace'],
        sans: ['"Archivo Variable"', 'system-ui', 'sans-serif'],
      },
      transitionTimingFunction: {
        expo: 'cubic-bezier(.16,1,.3,1)',
        quart: 'cubic-bezier(.76,0,.24,1)',
      },
      screens: { xs: '420px', '3xl': '1800px' },
    },
  },
  plugins: [],
};
export default config;
