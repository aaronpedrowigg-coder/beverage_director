import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#120c09",
          50: "#1c1410",
          100: "#261b16",
          200: "#35241c",
        },
        paper: {
          DEFAULT: "#f6edd8",
          dim: "#cbbfa6",
          mute: "#8f836f",
        },
        amber: {
          DEFAULT: "#e8a54b",
          dim: "#b47a28",
        },
        crush: "#e85d4c",
        leaf: "#7dba7a",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        floor: "0 18px 40px rgba(0,0,0,0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
