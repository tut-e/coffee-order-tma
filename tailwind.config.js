/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        tgBg: "var(--tg-theme-bg-color, #ffffff)",
        tgSecondaryBg: "var(--tg-theme-secondary-bg-color, #f4f4f5)",
        tgText: "var(--tg-theme-text-color, #18181b)",
        tgHint: "var(--tg-theme-hint-color, #71717a)",
        tgButton: "var(--tg-theme-button-color, #15803d)",
        tgButtonText: "var(--tg-theme-button-text-color, #ffffff)",
      },
    },
  },
  plugins: [],
};
