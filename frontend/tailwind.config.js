/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: "#090D1B",
          50: "#12182B",
          100: "#1A2238",
          200: "#232B45",
          300: "#2C3452",
        },
        violet: {
          DEFAULT: "#7867FF",
          light: "#A99CFF",
          dark: "#5B4BDB",
        },
        cyan: {
          DEFAULT: "#35D6E8",
          soft: "#7EE8F3",
        },
        cloud: "#F5F7FF",
        slate: {
          DEFAULT: "#8992A8",
          dark: "#5A647A",
        },
      },
      fontFamily: {
        heading: ["Space Grotesk", "system-ui", "sans-serif"],
        body: ["Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(120, 103, 255, 0.35)",
        "glow-cyan": "0 0 20px rgba(53, 214, 232, 0.3)",
      },
      animation: {
        "pulse-soft": "pulse 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        blink: "blink 4s ease-in-out infinite",
      },
      keyframes: {
        blink: {
          "0%, 45%, 55%, 100%": { transform: "scaleY(1)" },
          "50%": { transform: "scaleY(0.1)" },
        },
      },
    },
  },
  plugins: [],
};