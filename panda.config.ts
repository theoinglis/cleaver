import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  preflight: true,
  include: ["./src/**/*.{js,jsx,ts,tsx}"],
  exclude: [],
  theme: {
    extend: {
      tokens: {
        colors: {
          brand: {
            50: { value: "#fdf8f6" },
            100: { value: "#f8ede8" },
            200: { value: "#f0d9cf" },
            300: { value: "#e4bfae" },
            400: { value: "#d4a08a" },
            500: { value: "#c4826a" },
            600: { value: "#b0644e" },
            700: { value: "#934f3d" },
            800: { value: "#764033" },
            900: { value: "#5e342b" },
          },
          neutral: {
            50: { value: "#fafafa" },
            100: { value: "#f5f5f5" },
            200: { value: "#e5e5e5" },
            300: { value: "#d4d4d4" },
            400: { value: "#a3a3a3" },
            500: { value: "#737373" },
            600: { value: "#525252" },
            700: { value: "#404040" },
            800: { value: "#262626" },
            900: { value: "#171717" },
          },
        },
        fonts: {
          body: { value: "var(--font-geist-sans), system-ui, sans-serif" },
          mono: { value: "var(--font-geist-mono), monospace" },
        },
        shadows: {
          card: { value: "0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06)" },
          cardHover: { value: "0 10px 25px rgba(0,0,0,0.1), 0 4px 10px rgba(0,0,0,0.06)" },
          soft: { value: "0 2px 8px rgba(0,0,0,0.06)" },
        },
        radii: {
          card: { value: "16px" },
          pill: { value: "999px" },
        },
      },
    },
  },
  outdir: "styled-system",
});
