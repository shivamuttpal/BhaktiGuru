/**
 * Tailwind is only used by the legal pages (src/views/LegalPage.jsx), exactly as
 * in the original app. The home page is styled by its own CSS files.
 * @type {import('tailwindcss').Config}
 */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        playfair: ['Playfair Display', 'serif'],
      },
      colors: {
        maroon: { DEFAULT: '#7B1A38', 50: '#FDF2F5', 100: '#F2D8E0', 500: '#7B1A38', 600: '#5A1330', 700: '#4A0F27' },
        gold: { DEFAULT: '#B8860B', 50: '#FFFBF0', 100: '#F5E6C8', 500: '#B8860B', 600: '#996F09' },
      },
    },
  },
  plugins: [],
};
