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
        zf: {
          bg: "var(--zf-bg)",
          surface: "var(--zf-surface)",
          raised: "var(--zf-raised)",
          ink: "var(--zf-ink)",
          muted: "var(--zf-muted)",
          faint: "var(--zf-faint)",
          border: "var(--zf-border)",
          "border-strong": "var(--zf-border-strong)",
          action: "var(--zf-action)",
          "action-hover": "var(--zf-action-hover)",
          "action-ink": "var(--zf-action-ink)",
          "action-soft": "var(--zf-action-soft)",
          "action-soft-ink": "var(--zf-action-soft-ink)",
          warn: "var(--zf-warn)",
          "warn-soft": "var(--zf-warn-soft)",
          "warn-ink": "var(--zf-warn-ink)",
          danger: "var(--zf-danger)",
          "danger-soft": "var(--zf-danger-soft)",
          "danger-ink": "var(--zf-danger-ink)",
          ok: "var(--zf-ok)",
          "ok-soft": "var(--zf-ok-soft)",
          "ok-ink": "var(--zf-ok-ink)",
          ring: "var(--zf-ring)",
        },
        zulu: {
          50: "#eef6f0",
          100: "#d7eadd",
          600: "#0f766e",
          700: "#0b5e57",
          800: "#0a4a45",
          900: "#083a37",
        },
        brand: { DEFAULT: "#0f766e", dark: "#0b4f4a", light: "#e6f2ef" },
      },
      // Fallback for any `border` whose color class is not generated (e.g. `border-zf-danger/40`:
      // CSS-var colors take no opacity modifier). Tailwind's gray-200 default reads as a white hairline in dark mode.
      borderColor: { DEFAULT: "var(--zf-border)" },
      fontFamily: {
        sans: ["var(--font-source-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-source-serif)", "Georgia", "serif"],
      },
      keyframes: {
        "mkt-rise": {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "mkt-fade": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "mkt-drift": {
          from: { transform: "scale(1.06)" },
          to: { transform: "scale(1)" },
        },
        "zf-swap": {
          from: { opacity: "0", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "zf-float": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "zf-indeterminate": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(350%)" },
        },
      },
      animation: {
        "mkt-rise": "mkt-rise 0.7s cubic-bezier(0.16, 1, 0.3, 1) both",
        "mkt-fade": "mkt-fade 0.9s ease-out both",
        "mkt-drift": "mkt-drift 18s cubic-bezier(0.16, 1, 0.3, 1) both",
        "zf-swap": "zf-swap 0.45s cubic-bezier(0.16, 1, 0.3, 1) both",
        "zf-float": "zf-float 7s ease-in-out infinite",
        "zf-indeterminate": "zf-indeterminate 1.1s ease-in-out infinite",
      },
      borderRadius: {
        zf: "var(--zf-radius)",
        "zf-sm": "var(--zf-radius-sm)",
        "zf-lg": "var(--zf-radius-lg)",
      },
      boxShadow: {
        zf: "var(--zf-shadow)",
        "zf-md": "var(--zf-shadow-md)",
      },
    },
  },
  plugins: [],
};
export default config;
