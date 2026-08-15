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
        /** Page background and card surfaces. */
        canvas: "#f4f7fb",
        card: "#ffffff",
        line: "#dfe6f0",

        /** Text, darkest to lightest. */
        ink: {
          DEFAULT: "#16283d",
          soft: "#54657c",
          faint: "#8c9bad",
        },

        /** The one accent that means "tap this" or "this matters". */
        brand: {
          DEFAULT: "#2563eb",
          soft: "#e7efff",
        },

        /** Reserved for the house's own words. */
        sun: {
          DEFAULT: "#e0a300",
          soft: "#fff4d1",
        },

        alert: {
          DEFAULT: "#d0453f",
          soft: "#fdeceb",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(22,40,61,0.06), 0 8px 24px rgba(22,40,61,0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
