/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#2563eb',
          600: '#1d4ed8',
          700: '#1e40af',
          950: '#172033',
        },
      },
      boxShadow: {
        card: '0 16px 40px -24px rgba(15, 23, 42, 0.28)',
        float: '0 24px 70px -32px rgba(30, 64, 175, 0.32)',
      },
    },
  },
  plugins: [],
}
