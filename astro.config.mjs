import { defineConfig, envField } from "astro/config";

import vercel from "@astrojs/vercel";

// https://astro.build/config
export default defineConfig({
  site: "https://revanza.dev",
  // Every page is prerendered (the static default); only /api/chat opts out with `prerender = false`.
  adapter: vercel(),
  // Keep Astro 4-6 whitespace handling; Astro 7 defaults to "jsx", which drops spaces between inline elements.
  compressHTML: true,
  // Server-only settings for /api/chat, read at request time rather than inlined into the build.
  env: {
    schema: {
      GROQ_API_KEY: envField.string({ context: "server", access: "secret", optional: true }),
      GROQ_MODEL: envField.string({ context: "server", access: "secret", optional: true }),
      GROQ_FALLBACK_MODEL: envField.string({ context: "server", access: "secret", optional: true }),
      TURNSTILE_SECRET_KEY: envField.string({ context: "server", access: "secret", optional: true }),
    },
  },
  vite: {
    envPrefix: ["SANITY_"],
    envDir: ".",
    build: {
      chunkSizeWarningLimit: 6000,
    },
  },
});
