/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          red:    '#D42B2B',
          'red-dark': '#B91C1C',
          gold:   '#F0B429',
          dark:   '#0D1117',
          dark2:  '#161B22',
          dark3:  '#21262D',
        },
        muted:  '#8B949E',
        border: '#30363D',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in':  'fadeIn .2s ease-in',
        'slide-up': 'slideUp .25s ease-out',
      },
      keyframes: {
        fadeIn:  { from:{ opacity:0 }, to:{ opacity:1 } },
        slideUp: { from:{ transform:'translateY(8px)', opacity:0 }, to:{ transform:'translateY(0)', opacity:1 } },
      },
    },
  },
  plugins: [],
};
