/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enables dark mode styling using class="dark" on the html/body tag
  theme: {
    extend: {
      colors: {
        // Exact Soft Lavender SaaS Color Palette
        primary: {
          50: '#F5F3FF',
          100: '#DDD6FE',
          300: '#C084FC',
          500: '#8B5CF6', // Main Primary
          600: '#7C3AED', // Accent Primary
          700: '#6D28D9',
        },
        lavenderBg: {
          DEFAULT: '#F8F7FF',
          light: '#F5F3FF',
          white: '#FFFFFF',
        },
        lavenderText: {
          primary: '#111827',
          secondary: '#4B5563',
        }
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'sans-serif'], // Poppins & Inter premium typography
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'float-delayed': 'float 6s ease-in-out infinite 2s',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-12px)' },
        }
      }
    },
  },
  plugins: [],
}
