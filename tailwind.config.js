/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Syne'", "sans-serif"],
        body: ["'DM Sans'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
      colors: {
        vault: {
          bg: "#0a0a0f",
          surface: "#111118",
          card: "#16161f",
          border: "#1e1e2e",
          accent: "#6c63ff",
          accentHover: "#8b85ff",
          gold: "#f5c518",
          green: "#00d68f",
          red: "#ff4d6d",
          muted: "#4a4a6a",
          text: "#e8e8f0",
          subtext: "#8888aa",
        },
      },
      animation: {
        "slide-in": "slideIn 0.3s ease forwards",
        "fade-up": "fadeUp 0.4s ease forwards",
        pulse2: "pulse2 2s ease-in-out infinite",
      },
      keyframes: {
        slideIn: {
          from: { opacity: 0, transform: "translateX(-16px)" },
          to: { opacity: 1, transform: "translateX(0)" },
        },
        fadeUp: {
          from: { opacity: 0, transform: "translateY(12px)" },
          to: { opacity: 1, transform: "translateY(0)" },
        },
        pulse2: {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.5 },
        },
      },
    },
  },
  plugins: [],
};