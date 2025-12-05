/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Custom gray-850 for subtle dark mode backgrounds
        gray: {
          850: '#1a1a1a',
        },
      },
      borderWidth: {
        '3': '3px',
      },
    },
  },
  plugins: [],
}
