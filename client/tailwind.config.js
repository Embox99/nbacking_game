/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'nback': {
          bg: '#0a0e1a',
          surface: '#111827',
          border: '#1e293b',
          accent: '#3b82f6',
          'accent-dim': '#1d4ed8',
          muted: '#64748b',
        },
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
};
