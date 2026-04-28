import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'osh-dark': '#121212',
        'osh-card': '#1a1a1a',
        'osh-gold': '#d4af37',
        'osh-gold-hover': '#b5952f',
        'osh-gold-muted': 'rgba(212, 175, 55, 0.5)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'osh-gold-gradient': 'linear-gradient(135deg, #d4af37 0%, #b5952f 100%)',
      },
      boxShadow: {
        'gold-glow': '0 0 40px rgba(212, 175, 55, 0.3)',
        'gold-glow-lg': '0 0 60px rgba(212, 175, 55, 0.4)',
        'green-glow': '0 0 40px rgba(34, 197, 94, 0.4)',
        'red-glow': '0 0 40px rgba(239, 68, 68, 0.4)',
      },
      animation: {
        'spin-slow': 'spin 3s linear infinite',
      },
    },
  },
  plugins: [],
}
export default config
