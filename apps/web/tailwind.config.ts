import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14243D",
        muted: "#607089",
        brand: {
          50: "#F2F7FF",
          100: "#E5EEFC",
          200: "#C9DCF8",
          300: "#A6C4F0",
          400: "#76A0E3",
          500: "#3976D2",
          600: "#1557C0",
          700: "#10479F",
          800: "#0B367D",
          900: "#082653"
        },
        accent: {
          50: "#FFF7F1",
          100: "#FFEDDF",
          200: "#FFD8BE",
          300: "#FFBA8B",
          400: "#FF9854",
          500: "#F97316",
          600: "#E45A09",
          700: "#C44708"
        }
      },
      boxShadow: {
        soft: "0 10px 30px rgba(20, 36, 61, .06)",
        card: "0 3px 12px rgba(20, 36, 61, .055)",
        lift: "0 18px 42px rgba(20, 36, 61, .14)"
      },
      borderRadius: {
        "2xl": "1.125rem",
        "3xl": "1.5rem"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        editorial: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      letterSpacing: {
        editorial: ".08em"
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" }
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" }
        }
      },
      animation: {
        "fade-up": "fadeUp .5s ease-out both",
        "float-soft": "float 6s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
