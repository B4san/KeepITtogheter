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
        note: {
          yellow: "#FFF9C4",
          pink: "#FCE4EC",
          green: "#C8E6C9",
          blue: "#BBDEFB",
          purple: "#E1BEE7",
          gray: "#F5F5F5",
        },
      },
    },
  },
  plugins: [],
};
export default config;
