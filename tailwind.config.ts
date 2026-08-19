import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#1c1f23",
        muted: "#667085",
        line: "#d9e0df",
        brand: "#ee4d2d",
        leaf: "#0f8a63",
        ocean: "#2563eb",
      },
      boxShadow: {
        soft: "0 12px 32px rgba(28, 31, 35, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
