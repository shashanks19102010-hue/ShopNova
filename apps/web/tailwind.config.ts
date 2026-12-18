import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#20241d",
        muted: "#77796f",
        brand: {
          50: "#f5f6f1",
          100: "#e9ece3",
          200: "#d5dccb",
          300: "#b7c5a7",
          400: "#879875",
          500: "#657650",
          600: "#4b5b3d",
          700: "#38452f",
          800: "#293326",
          900: "#1c241b"
        },
        accent: {
          50: "#faf7f0",
          100: "#f1e8d7",
          200: "#dfcba6",
          300: "#ccb27e",
          400: "#b99a5c",
          500: "#a48143",
          600: "#846531",
          700: "#624a25"
        }
      },
      boxShadow: {
        soft: "0 12px 36px rgba(32, 36, 29, .055)",
        card: "0 3px 14px rgba(32, 36, 29, .045)",
        lift: "0 14px 34px rgba(32, 36, 29, .12)"
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        editorial: ["Georgia", "Times New Roman", "serif"]
      },
      letterSpacing: {
        editorial: ".13em"
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        }
      },
      animation: {
        "fade-up": "fadeUp .5s ease-out both"
      }
    }
  },
  plugins: []
};

export default config;
