import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14213d",
        muted: "#64748b",
        brand: {
          50: "#eef4ff",
          100: "#dce7ff",
          200: "#bfd1ff",
          300: "#91b0ff",
          400: "#5e87ff",
          500: "#315de8",
          600: "#244bd0",
          700: "#1d3da9",
          800: "#1c3487",
          900: "#192d6d"
        },
        accent: {
          50: "#fff3ed",
          100: "#ffe1d4",
          200: "#ffc3a8",
          300: "#ff9b70",
          400: "#ff7d4d",
          500: "#ff6b35",
          600: "#e95421",
          700: "#c63d16"
        }
      },
      boxShadow: {
        soft: "0 18px 55px rgba(20, 33, 61, .09)",
        card: "0 5px 22px rgba(20, 33, 61, .055)",
        lift: "0 18px 36px rgba(20, 33, 61, .13)"
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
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
        float: "float 5s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
