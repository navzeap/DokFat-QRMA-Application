/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Roboto"', 'sans-serif'],
      },
      colors: {
        emerald: {
          50: '#cefad0',
          100: '#abf7b1',
          200: '#83f28f',
          300: '#5ced73',
          400: '#39e75f',
          500: '#1fd655',
          600: '#00c04b',
          700: '#00ab41',
          800: '#008631',
          900: '#006020',
        }
      }
    },
  },
  plugins: [],
}
