import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        sidebar: "var(--sidebar)",
        accent: "var(--accent)",
        border: "rgba(148, 163, 184, 0.18)"
      },
      boxShadow: {
        card: "0 8px 30px rgba(15, 23, 42, 0.35)"
      }
    }
  },
  plugins: [typography]
};

export default config;
