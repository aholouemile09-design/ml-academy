/** @type {import('tailwindcss').Config} */
const jeton = (nom) => `rgb(var(--${nom}) / <alpha-value>)`;
// « Réussi » et « à cliquer » partagent le vert du site : une seule famille.
const reussite = { 200: jeton("accent-light"), 300: jeton("accent-light"), 400: jeton("accent-light"), 500: jeton("accent"), 600: jeton("accent") };

module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    // Niveaux, phases du calendrier et couleurs de profil portent des classes.
    "./lib/**/*.js",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: { 950: jeton("ink-950"), 900: jeton("ink-900"), 800: jeton("ink-800"), 700: jeton("ink-700"), 600: jeton("ink-600") },
        accent: { DEFAULT: jeton("accent"), light: jeton("accent-light") },
        emerald: reussite,
      },
      fontFamily: {
        sans: ["var(--police)", "system-ui", "sans-serif"],
        mono: ["var(--police-code)", "ui-monospace", "monospace"],
      },
      // Un seul arrondi, 6 px, et 8 px pour les grandes surfaces.
      borderRadius: { md: "5px", lg: "6px", xl: "6px", "2xl": "8px", "3xl": "8px" },
    },
  },
  plugins: [],
};
