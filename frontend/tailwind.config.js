/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: { 50: "#fef2f2", 100: "#fee2e2", 600: "#dc2626", 700: "#b91c1c", 800: "#991b1b" }
      },
      boxShadow: { soft: "0 10px 35px rgba(15, 23, 42, 0.06)" }
    }
  },
  plugins: []
};