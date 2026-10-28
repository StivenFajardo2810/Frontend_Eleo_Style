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
        brand: {
          50: '#fcf8f0',
          100: '#f8efdc',
          200: '#f1ddb7',
          300: '#e7c58a',
          400: '#dba55c',
          500: '#d08734',
          600: '#b86b27',
          700: '#944f22',
          800: '#793f21',
          900: '#64351e',
          950: '#3a1b0d',
        },
        atelier: {
          navy: '#0f172a',
          slate: '#1e293b',
          charcoal: '#090d16',
          gold: '#c69a57',
          goldLight: '#dfb776',
          cream: '#fbf9f5',
          card: '#141d2e',
          border: 'rgba(255, 255, 255, 0.08)',
        }
      },
      fontFamily: {
        serif: ['Cinzel', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-gold': '0 0 25px -5px rgba(198, 154, 87, 0.3)',
        'glow-blue': '0 0 25px -5px rgba(59, 130, 246, 0.3)',
        'luxury': '0 20px 40px -15px rgba(0, 0, 0, 0.5)',
      }
    },
  },
  plugins: [],
};
