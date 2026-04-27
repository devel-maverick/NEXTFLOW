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
        krea: {
          bg: "#0a0a0a",        // main background - bilkul dark
          surface: "#141414",    // cards/panels ka background
          border: "#262626",     // borders ke liye
          hover: "#1a1a1a",      // hover state
          accent: "#7c3aed",     // purple accent - connections ke liye
          "accent-light": "#a78bfa",
          text: "#e5e5e5",       // primary text
          "text-dim": "#737373", // secondary/dim text
          success: "#22c55e",    // green - success status
          error: "#ef4444",      // red - error status
          warning: "#eab308",    // yellow - running status
        },
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": {
            boxShadow: "0 0 5px rgba(124, 58, 237, 0.3), 0 0 20px rgba(124, 58, 237, 0.1)",
          },
          "50%": {
            boxShadow: "0 0 15px rgba(124, 58, 237, 0.6), 0 0 40px rgba(124, 58, 237, 0.3)",
          },
        },
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
