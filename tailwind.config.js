/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          DEFAULT: '#C7AE6A',
          light: '#d5c28f',
          dark: '#b99a45',
        },
        black: {
          pure: '#000000',
          dark: '#060606',
        },
        gray: {
          'very-dark': '#1f1f1f',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
