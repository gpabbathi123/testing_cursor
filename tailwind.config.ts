import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        ink: "var(--ink)",
        card: "var(--card)",
        crimson: "var(--crimson)",
        "crimson-ink": "var(--crimson-ink)",
        gold: "var(--gold)",
        line: "var(--line)",
        muted: "var(--muted)",
        plum: "var(--plum)",
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "var(--font-dev)", "var(--font-tel)", "Noto Sans Telugu", "Noto Sans Devanagari", "Nunito", "ui-rounded", "sans-serif"],
      },
      borderRadius: {
        chunk: "1.5rem",
      },
      boxShadow: {
        chunk: "4px 4px 0 0 var(--ink)",
        chunksm: "3px 3px 0 0 var(--ink)",
      },
    },
  },
  plugins: [],
};

export default config;
