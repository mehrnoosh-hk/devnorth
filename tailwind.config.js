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
          // Brand accent colors (strategic use only)
          aqua: '#90E9C7',
          turquoise: '#13C4A3',
          blue: '#39A0ED',
          forest: '#4C6085',

          // Monochrome base palette
          black: '#0C0C0C',
          card: '#161616',
          'card-hover': '#1A1A1A',
          border: '#2A2A2A',
          'border-subtle': '#1F1F1F',
          'text-secondary': '#A0A0A0',
          'text-muted': '#6B7280',

          // Legacy gradients (consider deprecating)
          'gradient-start': '#050706',
          'gradient-end': '#121715',
        },
        // Category accent colors (muted for left borders)
        category: {
          architecture: '#64748B',    // slate - solid, structural
          thinking: '#7C3AED',        // purple - cerebral
          technical: '#3B82F6',       // blue - technical
          quality: '#10B981',         // emerald - quality/standards
          scalability: '#F59E0B',     // amber - performance
          incident: '#EF4444',        // red - urgency
          strategy: '#8B5CF6',        // violet - strategic
          communication: '#06B6D4',   // cyan - communication
          impact: '#EC4899',          // pink - people/team
          execution: '#6366F1',       // indigo - execution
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
