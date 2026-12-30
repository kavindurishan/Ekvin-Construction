/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Plus Jakarta Sans', 'Space Grotesk', 'system-ui', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace']
      },
      colors: {
        obsidian: '#050810',
        surface: '#0b1120',
        elevated: '#111a2e',
        brand: {
          navy: '#041c44',
          cobalt: '#0077ff',
          cyan: '#0ea5e9'
        }
      }
    }
  },
  plugins: []
};
