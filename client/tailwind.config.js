/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          void: '#090D0C',       // Deepest background
          card: '#111715',       // Elevated surface
          border: '#1E2923',     // Subtle border
          muted: '#7E9287',      // Secondary text
          accent: '#10B981',     // Emerald green accent
          accentGlow: 'rgba(16, 185, 129, 0.15)',
          accentDim: '#064E3B',  // Dark accent fill
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}