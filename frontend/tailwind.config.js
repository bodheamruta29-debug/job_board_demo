/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        brand: {
          primary: '#3065F5',
          dark: '#17212B',
          bg: '#F5F7FA',
          surface: '#FFFFFF',
          muted: '#64748B',
          border: '#E2E8F0',
          success: '#16A34A',
        },
      },
    },
  },
  plugins: [],
};
