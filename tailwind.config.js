/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        mono: ['"Courier New"', 'Courier', 'monospace'],
        sans: ['Garamond', 'Georgia', 'serif'],
      },
      colors: {
        // Light mode — warm parchment
        parchment: '#f5f0e8',
        'parchment-dark': '#ede5d4',
        ink: '#3d2b1f',
        'ink-muted': '#7a6252',
        accent: '#c4956a',
        'accent-light': '#e8d5bb',
        divider: '#d9cbb8',

        // Dark mode — deep walnut
        walnut: '#1a1209',
        'walnut-surface': '#241a0e',
        'walnut-border': '#3d2e1e',
        cream: '#e8d9c0',
        'cream-muted': '#a89278',
        'accent-warm': '#c4956a',
      },
      letterSpacing: {
        widest: '0.2em',
      }
    },
  },
  plugins: [],
}
