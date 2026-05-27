/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"]
      },
      colors: {
        ink: "#020617",
        cyanx: "#22d3ee",
        mintx: "#34d399"
      },
      boxShadow: {
        glow: "0 0 34px rgba(34, 211, 238, 0.28)"
      }
    }
  },
  plugins: []
};
