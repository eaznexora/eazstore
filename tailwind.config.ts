import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        emerald: {
          950: "#061F17",
          900: "#0B3B2B",
          850: "#0E4332",
          800: "#124E3B",
          700: "#18634B",
          600: "#1F7B5E",
          500: "#2B9975",
          100: "#E3ECE7",
          50: "#F0F5F2",
        },
        cream: {
          50: "#FDFCFA",
          100: "#F6F7F4",
          200: "#EFEFEA",
          300: "#E5EAE6",
        },
        gold: {
          300: "#F6E4A6",
          400: "#E8C86A",
          500: "#D4AF37",
          600: "#B89223",
          700: "#8C6E15",
        },
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(11, 59, 43, 0.08)",
        "glass-specular": "inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.85), 0 8px 24px -4px rgba(11, 59, 43, 0.12)",
        "glass-emerald": "inset 0 1.5px 1px 0 rgba(255, 255, 255, 0.35), 0 12px 30px -6px rgba(6, 31, 23, 0.35)",
        "gold-glow": "0 0 20px -2px rgba(212, 175, 55, 0.35)",
        "emerald-soft": "0 10px 25px -5px rgba(11, 59, 43, 0.15)",
      },
      fontFamily: {
        serif: ["Playfair Display", "Georgia", "serif"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
        arabic: ["Amiri", "Traditional Arabic", "serif"],
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.05)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 4s ease-in-out infinite",
        shimmer: "shimmer 2.5s infinite",
      },
    },
  },
  plugins: [],
};
export default config;
