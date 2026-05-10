/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}', './index.ts'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // App base
        bg: '#0F0F14',
        surface: '#1A1A24',
        surface2: '#252533',
        border: '#2E2E3E',
        // Text
        text: '#FFFFFF',
        'text-muted': '#9999B3',
        'text-dim': '#5A5A7A',
        // Primary
        primary: '#6C63FF',
        'primary-light': '#8B83FF',
        'primary-dark': '#4D45CC',
        // Habit colors (8 vivid options)
        'habit-indigo': '#6C63FF',
        'habit-teal': '#2DD4BF',
        'habit-rose': '#FB7185',
        'habit-amber': '#FBBF24',
        'habit-emerald': '#34D399',
        'habit-sky': '#38BDF8',
        'habit-violet': '#A78BFA',
        'habit-orange': '#FB923C',
      },
      fontFamily: {
        sans: ['Inter_400Regular'],
        medium: ['Inter_500Medium'],
        semibold: ['Inter_600SemiBold'],
        bold: ['Inter_700Bold'],
      },
    },
  },
  plugins: [],
};
