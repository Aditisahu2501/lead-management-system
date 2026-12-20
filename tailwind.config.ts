import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#16222B",
        paper: "#F5F7F8",
        brand: { DEFAULT: "#0F766E", dark: "#0B5C56", soft: "#E3F3F1" },
      },
      keyframes: {
        "slide-in": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        "slide-up": { from: { transform: "translateY(12px)", opacity: "0" }, to: { transform: "translateY(0)", opacity: "1" } },
      },
      animation: { "slide-in": "slide-in .2s ease-out", "slide-up": "slide-up .2s ease-out" },
      fontFamily: { sans: ["var(--font-figtree)", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
export default config;