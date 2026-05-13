import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      colors: {
        // TMN palette: navy primary, amber accent. Newspaper-inspired.
        brand: {
          50: "#eef2ff",
          100: "#dbe4ff",
          200: "#b8c8ff",
          500: "#1e3a8a",
          600: "#1e40af",
          700: "#172554",
        },
        accent: {
          500: "#f59e0b",
          600: "#d97706",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
