/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          bg: '#0a0e1a',
          bg2: '#0f1525',
          bg3: '#151d30',
          surface: '#1a2438',
          surface2: '#1f2d45',
          border: 'rgba(99,179,237,0.15)',
          border2: 'rgba(99,179,237,0.3)',
        },
      },
      fontFamily: {
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
