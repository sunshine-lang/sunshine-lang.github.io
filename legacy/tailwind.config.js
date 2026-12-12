/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0c0c0c',
        acid: '#32ff65',
        paper: '#f5f4ef',
      },
      fontFamily: {
        display: ['Kanit', 'Arial Narrow', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
