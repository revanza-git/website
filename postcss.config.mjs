// Tailwind 3 runs as a PostCSS plugin through Vite (it used to be wired in by @astrojs/tailwind,
// which does not support Astro 6+). The @tailwind directives live in src/assets/css/main.css.
export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
