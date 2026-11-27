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
        background: 'rgb(var(--wf-background) / <alpha-value>)',
        primary: 'rgb(var(--wf-primary) / <alpha-value>)',
        accent: 'rgb(var(--wf-accent) / <alpha-value>)',
        card: 'rgb(var(--wf-card) / <alpha-value>)',
        raised: 'rgb(var(--wf-raised) / <alpha-value>)',
        line: 'rgb(var(--wf-line) / <alpha-value>)',
        text: 'rgb(var(--wf-text) / <alpha-value>)',
        secondary: 'rgb(var(--wf-secondary) / <alpha-value>)',
        destructive: 'rgb(var(--wf-destructive) / <alpha-value>)',
        'on-accent': 'rgb(var(--wf-on-accent) / <alpha-value>)',

        // Aliases usados pelos componentes atuais.
        canvas: 'rgb(var(--wf-background) / <alpha-value>)',
        surface: 'rgb(var(--wf-card) / <alpha-value>)',
        ink: 'rgb(var(--wf-text) / <alpha-value>)',
        muted: 'rgb(var(--wf-secondary) / <alpha-value>)',
        brand: 'rgb(var(--wf-primary) / <alpha-value>)',
        danger: 'rgb(var(--wf-destructive) / <alpha-value>)',
        warning: 'rgb(var(--wf-accent) / <alpha-value>)',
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
