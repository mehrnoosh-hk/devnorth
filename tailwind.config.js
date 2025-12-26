/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./index.tsx",
    "./App.tsx",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./services/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          aqua: '#90E9C7',
          turquoise: '#13C4A3',
          blue: '#39A0ED',
          forest: '#4C6085',
          black: '#0C0C0C',  // Changed to match your desired background
          'gradient-start': '#050706',
          'gradient-end': '#121715',
        }
      },
      borderRadius: {
        'sm': 'var(--radius-sm)',
        'md': 'var(--radius-md)',
        'lg': 'var(--radius-lg)',
      },
      boxShadow: {
        'glow-aqua': '0 0 20px -5px rgba(54, 241, 205, var(--shadow-glow-aqua-opacity))',
        'glow-teal': '0 0 25px -5px rgba(19, 196, 163, var(--shadow-glow-teal-opacity))',
      },
      fontWeight: {
        'bold': 'var(--font-weight-bold)',
        'semibold': 'var(--font-weight-semibold)',
      },
      letterSpacing: {
        'wide': 'var(--letter-spacing-wide)',
        'wider': 'var(--letter-spacing-wider)',
      }
    }
  },
  plugins: [],
}
