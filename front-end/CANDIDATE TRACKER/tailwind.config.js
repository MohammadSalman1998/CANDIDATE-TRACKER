/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg0: 'var(--bg0)',
        bg1: 'var(--bg1)',
        card: 'var(--card)',
        line: 'var(--line)',
        text: 'var(--text)',
        muted: 'var(--muted)',
        accent: 'var(--accent)',
        accent2: 'var(--accent2)',
        danger: 'var(--danger)',
      },
      borderRadius: {
        xl2: '18px',
      },
      boxShadow: {
        card: '0 18px 45px rgba(0,0,0,.42)',
      },
    },
  },
  plugins: [],
};

