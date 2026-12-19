/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0B1020',
          secondary: '#11182B',
          elevated: '#161F36',
        },
        accent: {
          primary: '#7C5CFC',
          secondary: '#22D3EE',
        },
        text: {
          main: '#F8FAFC',
          muted: '#94A3B8',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 32px -8px rgba(124, 92, 252, 0.35)',
        cyanGlow: '0 0 28px -8px rgba(34, 211, 238, 0.28)',
        card: '0 10px 30px -12px rgba(2, 6, 23, 0.65)',
      },
    },
  },
  plugins: [],
};
