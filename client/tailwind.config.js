/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172b24",
        forest: "#1d5945",
        leaf: "#dceee4",
        cream: "#f7f8f3",
        coral: "#e77757",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 12px 35px rgba(23, 43, 36, 0.08)",
      },
    },
  },
  plugins: [],
};
