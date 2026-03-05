/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['Bebas Neue', 'cursive'],
        body: ['Outfit', 'sans-serif'],
        mono: ['Space Mono', 'monospace'],
      },
      colors: {
        gold: '#F5C518',
        neon: '#00FFB2',
        flame: '#FF4D1C',
        ink: '#0A0A0A',
        coal: '#111111',
        ash: '#1A1A1A',
        smoke: '#2A2A2A',
      },
    },
  },
  plugins: [],
}
