/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "primary": "#094cb2",
        "primary-container": "#3366cc",
        "primary-fixed": "#d9e2ff",
        "primary-fixed-dim": "#b1c5ff",
        "on-primary": "#ffffff",
        "on-primary-container": "#e7ebff",
        "on-primary-fixed": "#001946",
        "on-primary-fixed-variant": "#00419d",

        "secondary": "#5a5f63",
        "secondary-container": "#dfe3e8",
        "secondary-fixed": "#dfe3e8",
        "secondary-fixed-dim": "#c2c7cc",
        "on-secondary": "#ffffff",
        "on-secondary-container": "#606569",
        "on-secondary-fixed": "#171c20",
        "on-secondary-fixed-variant": "#42474b",

        "tertiary": "#6d5e00",
        "tertiary-container": "#bfab49",
        "tertiary-fixed": "#f9e37a",
        "tertiary-fixed-dim": "#dcc661",
        "on-tertiary": "#ffffff",
        "on-tertiary-container": "#4a3f00",
        "on-tertiary-fixed": "#211b00",
        "on-tertiary-fixed-variant": "#524600",

        "background": "#faf9fa",
        "on-background": "#1b1c1d",

        "surface": "#faf9fa",
        "surface-bright": "#faf9fa",
        "surface-dim": "#dbdadb",
        "surface-tint": "#2259bf",
        "surface-variant": "#e3e2e3",
        "on-surface": "#1b1c1d",
        "on-surface-variant": "#434653",

        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f5f3f4",
        "surface-container": "#efedee",
        "surface-container-high": "#e9e8e9",
        "surface-container-highest": "#e3e2e3",

        "inverse-surface": "#303031",
        "inverse-on-surface": "#f2f0f1",
        "inverse-primary": "#b1c5ff",

        "outline": "#737784",
        "outline-variant": "#c3c6d5",

        "error": "#ba1a1a",
        "error-container": "#ffdad6",
        "on-error": "#ffffff",
        "on-error-container": "#93000a",
      },
      borderRadius: {
        "DEFAULT": "0.125rem",
        "lg": "0.25rem",
        "xl": "0.5rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        "full": "0.75rem",
      },
      fontFamily: {
        "headline": ["Noto Serif", "serif"],
        "display": ["Noto Serif", "serif"],
        "body": ["Inter", "sans-serif"],
        "label": ["Public Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
}
