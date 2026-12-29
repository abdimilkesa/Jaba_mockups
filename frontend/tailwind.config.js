/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: ['selector', '[data-theme="dark"]'],
  theme: {
    extend: {
      colors: {
        accent: 'var(--o)',
        'on-accent': 'var(--on)',
        surface: 'var(--card)',
        canvas: 'var(--bg)',
        ink: 'var(--fg)',
        muted: 'var(--m)',
        line: 'var(--line)',
      },
      fontFamily: {
        display: ['"Anton"', '"Bricolage Grotesque"', 'Impact', 'sans-serif'],
        heading: ['"Bricolage Grotesque"', 'Impact', 'sans-serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        up: {
          from: { opacity: '0', translate: '0 40px' },
          to: { opacity: '1', translate: '0 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-0.07em) rotate(2deg)' },
        },
      },
      animation: {
        up: 'up 0.3s ease-out both',
        float: 'float 4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
