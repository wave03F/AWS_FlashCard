/** @type {import('tailwindcss').Config} */
import colors from 'tailwindcss/colors'

// CLOUD JUNIOR theme: bright sky, chunky rounded shapes, solid "game" shadows.
// Existing utility classes are re-mapped here so every page picks up the look.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        // Prompt covers Latin and Thai with one rounded, bold-friendly face.
        sans: ['Prompt', 'Noto Sans Thai', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      colors: {
        aws: {
          orange: '#FF9900',
        },
        // Neutrals become a navy-tinted scale so text and borders match the sky.
        slate: {
          50: '#f2f9ff',
          100: '#e3f1fd',
          200: '#c6e2f8',
          300: '#9cc8ee',
          400: '#6b9bc9',
          500: '#3f6a97',
          600: '#365b85',
          700: '#244567',
          800: '#16304e',
          900: '#0b1f38',
          950: '#06132a',
        },
        // Indigo accents become a vivid ocean blue.
        indigo: colors.blue,
        sunny: {
          300: '#ffe066',
          400: '#ffd43b',
          500: '#fcc419',
        },
      },
      borderRadius: {
        md: '0.75rem',
        lg: '1rem',
        xl: '1.25rem',
        '2xl': '1.75rem',
        '3xl': '2.25rem',
      },
      boxShadow: {
        // Solid, offset shadows read as thick game panels instead of soft blur.
        sm: '0 2px 0 rgba(22, 80, 140, 0.14)',
        DEFAULT: '0 3px 0 rgba(22, 80, 140, 0.16)',
        md: '0 5px 0 rgba(22, 80, 140, 0.18)',
        lg: '0 8px 0 rgba(22, 80, 140, 0.18), 0 18px 28px -10px rgba(22, 80, 140, 0.25)',
        xl: '0 10px 0 rgba(22, 80, 140, 0.18), 0 24px 36px -12px rgba(22, 80, 140, 0.3)',
      },
      ringWidth: {
        // Card outlines (ring-1) become 2px borders; focus rings (ring-2) stay visible.
        1: '2px',
      },
      keyframes: {
        'match-pop': {
          '0%': { transform: 'scale(1)' },
          '45%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '25%': { transform: 'translateX(-5px)' },
          '75%': { transform: 'translateX(5px)' },
        },
        'cloud-drift': {
          '0%': { transform: 'translateX(-30vw)' },
          '100%': { transform: 'translateX(130vw)' },
        },
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'match-pop': 'match-pop 0.45s ease-out',
        'fade-up': 'fade-up 0.25s ease-out',
        shake: 'shake 0.3s ease-in-out',
        'cloud-drift': 'cloud-drift 80s linear infinite',
        bob: 'bob 3.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
