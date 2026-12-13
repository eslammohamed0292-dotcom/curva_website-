import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#000000', paper: '#ffffff', fog: '#f2f2f0', stone: '#d9d9d5', graphite: '#6a6a66', danger: '#b3261e' },
      fontFamily: { display: ['var(--font-display)', 'system-ui', 'sans-serif'], body: ['var(--font-body)', 'system-ui', 'sans-serif'] },
      keyframes: {
        heroIn: { '0%': { transform: 'scale(1.06)' }, '100%': { transform: 'scale(1)' } },
        rise: { '0%': { opacity: '0', transform: 'translateY(14px)' }, '100%': { opacity: '1', transform: 'none' } },
      },
      animation: { heroIn: 'heroIn 2.2s cubic-bezier(.2,.7,.2,1) both', rise: 'rise .9s .25s cubic-bezier(.2,.7,.2,1) both' },
    },
  },
  plugins: [],
};
export default config;
