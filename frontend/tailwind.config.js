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
        // High-quality modern SaaS color palettes
        primary: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          500: '#0284c7', // Slate Blue Accent
          600: '#0369a1',
          700: '#075985',
        },
        darkBg: {
          DEFAULT: '#0B0F19', // Sleek dark slate
          card: '#151D30',    // Glowing card backgrounds
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'], // Premium custom typography
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      }
    },
  },
  plugins: [],
}
