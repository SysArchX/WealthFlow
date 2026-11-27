/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './App.tsx',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--wf-canvas) / <alpha-value>)',
        surface: 'rgb(var(--wf-surface) / <alpha-value>)',
        raised: 'rgb(var(--wf-raised) / <alpha-value>)',
        line: 'rgb(var(--wf-line) / <alpha-value>)',
        ink: 'rgb(var(--wf-ink) / <alpha-value>)',
        muted: 'rgb(var(--wf-muted) / <alpha-value>)',
        brand: '#10B981',
        accent: '#3B82F6',
        danger: '#F43F5E',
        warning: '#F59E0B',
      },
      fontFamily: {
        sans: ['System'],
      },
      borderRadius: {
        card: '20px',
      },
    },
  },
  plugins: [],
};
