/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        teal: { DEFAULT: "#0F766E", dark: "#134E4A", light: "#14B8A6" },
        cream: { DEFAULT: "#FFFBF5", dark: "#F5EDE3" },
        gold: "#C6973F",
      },
    },
  },
  plugins: [],
};
