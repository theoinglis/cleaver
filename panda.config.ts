import { defineConfig } from "@pandacss/dev";

export default defineConfig({
  preflight: true,
  include: ["./src/**/*.{js,jsx,ts,tsx}"],
  exclude: [],
  theme: {
    extend: {
      keyframes: {
        slideUp: {
          "0%": { transform: "translateY(100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      tokens: {
        colors: {
          brand: {
            50: { value: "#f4e4da" },
            100: { value: "#edd5c6" },
            200: { value: "#ddb9a0" },
            300: { value: "#cc9a78" },
            400: { value: "#c4886a" },
            500: { value: "#b87050" },
            600: { value: "#a05e40" },
            700: { value: "#844c34" },
            800: { value: "#6a3c28" },
            900: { value: "#3a2820" },
          },
          neutral: {
            50: { value: "#f7f3ef" },
            100: { value: "#efe9e2" },
            200: { value: "#e0d8d0" },
            300: { value: "#c8bfb5" },
            400: { value: "#a0908a" },
            500: { value: "#7a6e68" },
            600: { value: "#5a4e48" },
            700: { value: "#4a3e38" },
            800: { value: "#3a2820" },
            900: { value: "#2a1c16" },
          },
          sage: {
            50: { value: "#e2eedc" },
            100: { value: "#c8dcc0" },
            200: { value: "#a8c8a0" },
            300: { value: "#8ab480" },
            400: { value: "#7a9a72" },
            500: { value: "#6a8862" },
            600: { value: "#587250" },
            700: { value: "#465c40" },
            800: { value: "#364830" },
            900: { value: "#263420" },
          },
        },
        fonts: {
          body: { value: "var(--font-nunito), system-ui, sans-serif" },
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
