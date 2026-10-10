/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#05070B',
        surface: {
          DEFAULT: '#0B0F17',
          light: '#111724',
          lighter: '#172033',
          dark: '#070A0F',
          card: 'rgba(12, 16, 25, 0.75)'
        },
        charcoal: {
          950: '#030508',
          900: '#06080D',
          850: '#0A0D14',
          800: '#0F1420',
          700: '#171F2E',
          600: '#232E42',
          500: '#34435C',
          400: '#526685',
        },
        volt: {
          orange: '#FF6B00',
          amber: '#FF8800',
          gold: '#F59E0B',
          glow: '#FFA23A',
          dark: '#D45500',
          light: '#FFB26B',
          cyan: '#FF8800', // alias for graceful transition
          blue: '#FF6B00', // alias for graceful transition
          emerald: '#10B981',
          rose: '#F43F5E',
          purple: '#A855F7'
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        display: ['Outfit', 'sans-serif']
      },
      backgroundImage: {
        'radial-glow': 'radial-gradient(ellipse 80% 60% at 50% -20%, rgba(255, 107, 0, 0.15), rgba(255, 255, 255, 0))',
        'subtle-grid': 'radial-gradient(circle, rgba(255, 107, 0, 0.08) 1px, transparent 1px)'
      }
    },
  },
  plugins: [],
}
