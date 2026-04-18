/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f3f7fb",
          100: "#e4edf6",
          500: "#2a6ab4",
          700: "#1b4c87",
          900: "#102c4f",
        },
      },
    },
  },
  plugins: [],
};
