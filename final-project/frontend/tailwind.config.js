/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}','./components/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { blue:'#1a3c6e', teal:'#0d9488', gold:'#f59e0b', red:'#e53e3e', pale:'#eef4ff', dark:'#0f1a2e' }
      },
      fontFamily: { heading:['Montserrat','sans-serif'] }
    }
  },
  plugins: []
}
