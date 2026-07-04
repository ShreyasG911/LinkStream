/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          900: '#090a0f',
          800: '#11131d',
          700: '#1a1d2d',
          600: '#262a40',
        },
        neon: {
          cyan: '#00f2fe',
          blue: '#4facfe',
          purple: '#b06ab3',
          pink: '#f15f79',
          emerald: '#10b981',
        }
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 15px -5px rgba(0, 242, 254, 0.5)' },
          '100%': { boxShadow: '0 0 25px 5px rgba(176, 106, 179, 0.7)' },
        }
      }
    },
  },
  plugins: [],
}
