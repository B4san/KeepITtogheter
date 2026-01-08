import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        accent: "var(--accent)",
        note: {
          green: "#E8F5E9",
          mint: "#F1F8E9",
          sage: "#DCEDC8",
          leaf: "#C8E6C9",
          emerald: "#A5D6A7",
          gray: "#F5F5F5",
        },
      },
    },
  },
  plugins: [],
};
export default config;
