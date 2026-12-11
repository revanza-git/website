# AGENTS.md

Guidance for AI coding agents working in this repository.

## Project Overview

This is Revanza Raytama's personal portfolio site. It is an Astro app with Tailwind CSS, local JSON content, and Sanity CMS for blog data. Every page is prerendered; the one server route, `/api/chat`, powers the portfolio assistant.

Primary stack:

- Astro 7 static output: prerendered pages plus `/api/chat` (`prerender = false`) on `@astrojs/vercel`
- Tailwind CSS 3 with `darkMode: "class"`, run as a PostCSS plugin (`postcss.config.mjs`)
- TypeScript config based on `astro/tsconfigs/strict`
- Sanity client and schemas for CMS-backed content
- Biome for linting and import organization
- Node's built-in test runner for integration regression tests
- Playwright for production monitoring checks

## Repository Layout

- `src/pages/` contains Astro routes. Each section is a folder with `index.astro` and `[slug].astro` (`projects/`, `blog/`); `posts.astro` and `post/[slug].astro` are legacy redirect stubs.
- `src/layouts/main.astro` is the single site shell used by every page.
- `src/components/` contains reusable Astro components, including homepage sections.
- `src/assets/css/main.css` contains Tailwind directives and small global styles.
- `src/assets/js/main.js` contains client-side behavior: dark-mode toggling, header state, scroll reveals, and the view-transition hooks that re-run set-up on `astro:page-load`.
- `src/collections/` contains local JSON data: projects, experiences, menu entries, and the list-shaped copy of the home and about pages (`home.json`, `about.json`).
- `src/lib/sanity.ts` contains Sanity client helpers and GROQ queries.
- `studio/schemas/` contains the Sanity Studio document schemas. The Studio is a separate app that shares this package: `sanity.config.ts` and `sanity.cli.ts` stay at the repo root because the Sanity CLI reads them from the working directory, and `.sanity/` is its generated cache, not tracked.
- `public/` contains static assets served at site-root paths such as `/assets/images/...`.
- `tests/integration/` contains Node test-runner regression tests.
- `tests/monitoring/` contains Playwright checks against the production site.
- `docs/` contains living guides and the backlog. `docs/releases/<date>/` holds the records of one release (planning, QA, monitoring, stakeholder note); they are history, not instructions.
- `.claude/` contains Claude Code project settings and hooks (`settings.json`, `hooks/`). `CLAUDE.md` at the root adds Claude-specific architecture notes on top of this file.

## Local Setup

Use Node 22, version 22.23.4 or newer (Astro 7 refuses to run on older releases). The repo has `.node-version` set to `v22`, `engines.node` set to `22.x`, and is configured for npm.

Install dependencies with:

```bash
npm ci
```

Copy environment defaults before local development:

```bash
cp .env.example .env
```

Sanity variables:

- `SANITY_PROJECT_ID` is optional; when empty, `src/lib/sanity.ts` falls back to the Studio project id in `sanity.config.ts`
- `SANITY_DATASET` defaults to `production`

Optional variables include `FORMSPREE_ENDPOINT`, `SITE_URL`, `FEED_URL`, `BLOG_URL`, `ENABLE_HTML_INJECT`, `HEADER_INJECT`, and `FOOTER_INJECT`.

Assistant variables (server-side only, never exposed to the browser; `/api/chat` reads them at request time through `astro:env/server`, declared in `astro.config.mjs`): `GROQ_API_KEY` enables `/api/chat`; `GROQ_MODEL` and `GROQ_FALLBACK_MODEL` pick the Groq models; `PUBLIC_TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` optionally enable Cloudflare Turnstile.

Do not commit real `.env`, `.env.local`, secrets, tokens, or production credentials.

## Development Commands

- `npm run dev` starts the Astro dev server.
- `npm start` is an alias for `npm run dev`.
- `npm run docker:dev` starts the dev server through Docker Compose on port `4321`.
- `npm run docker:dev:down` stops the Docker Compose stack.
- `npm run sanity:dev` starts Sanity Studio.
- `npm run preview` previews a production build.

The local site normally runs at `http://localhost:4321`.

## Validation Commands

Use the narrowest useful validation for the change:

- `npm run check` runs Biome lint checks.
- `npm run test:integration` runs repository regression tests, including the assistant retrieval checks (no network).
- `npm run test:assistant` runs the assistant eval (`tests/assistant/cases.json`) against a running site; it calls Groq and needs `GROQ_API_KEY`.
- `npm run test` currently aliases integration tests.
- `npm run build` runs `astro check` and `astro build`. The Vercel adapter emits the `nodejs22.x` function runtime because the build runs on Node 22.
- `npm run build:memory` runs the production build with increased Node memory.
- `npm run test:monitoring` runs Playwright checks against `https://revanza.vercel.app`.

Run `npm run build` before finishing changes that affect routes, layouts, content rendering, Sanity data, or config. Run `npm run test:integration` for redirect, security, layout injection, or anchor-link changes.

`npm run check:fix` mutates files. Use it only when formatting/lint fixes are intended.

## Code Style

- Prefer existing Astro component and layout patterns.
- Use Tailwind utility classes for page and component styling.
- Keep global CSS small and intentional in `src/assets/css/main.css`.
- Use the `@/*` alias for imports from `src` when it improves readability.
- Keep static asset references rooted at `/assets/...` for files under `public/assets/...`.
- For external links opened with `target="_blank"`, include `rel="noopener noreferrer"`. The integration test enforces this.
- Preserve the explicit `ENABLE_HTML_INJECT === "true"` gate in `src/layouts/main.astro`.
- Keep comments sparse and useful.
- Follow the existing mix of tabs/spaces as formatted by the touched file; do not reformat unrelated files.

## Content Guidelines

Projects are primarily maintained in `src/collections/projects.json`. Keep each project entry internally consistent:

- `slug` should match its dynamic route.
- `url` should normally be `/projects/<slug>`.
- `image` and `screenshots[].src` should point to files in `public/assets/images/projects/...`.
- `links` should include only public, working URLs.
- `stacks`, `problem`, `solution`, `proof`, and `result` drive the detail page content.

Navigation entries live in `src/collections/menu.json`.

Page copy that is a list (home metrics and practice areas, about strengths and contact links) lives in `src/collections/home.json` and `src/collections/about.json`. Paragraph prose stays in the page file.

Sanity-backed post helpers live in `src/lib/sanity.ts`; keep GROQ query fields aligned with the `Post` interface and the Studio schema in `studio/schemas/post.ts`.

## UI and Accessibility Notes

- Maintain light and dark mode behavior; dark mode is class-based on the root HTML element.
- Keep responsive layouts usable on mobile and desktop.
- Use semantic headings and meaningful `alt` text for portfolio images.
- Avoid adding hidden runtime dependencies for static pages unless Astro hydration is truly needed.
- Motion is CSS-driven: `.rise` with `--rise-i` staggers page headings in on a full load, `data-reveal` fades sections in on scroll, and Astro view transitions cross-fade between pages. Keep animations short, keep them under the existing `prefers-reduced-motion` rule, and do not add a motion library.
- Keep hero and project imagery inspectable; do not replace content images with purely decorative assets.

## Testing Notes

The integration suite checks:

- Vercel redirects for legacy `/posts` and `/post/:slug` routes.
- Redirect pages' canonical and noindex semantics.
- `target="_blank"` link security attributes.
- HTML injection remaining gated by `ENABLE_HTML_INJECT`.
- Assistant retrieval: the corpus covers every case study, and recruiter-style questions rank the right case study first.

The assistant eval (`npm run test:assistant`) asks the live endpoint thirty-three questions and checks required and forbidden phrases; run it after changing `assistant.json`, the prompt, the retrieval code, or the case-study copy.

The monitoring suite opens production URLs and fails on page errors, console errors, or failed requests. It requires network access and reflects the deployed site, not necessarily local changes.

## Deployment

The main site is configured for Vercel:

- Framework preset: Astro
- Build command: `npm run build:memory`
- Install command: `npm ci`
- No output directory setting: `@astrojs/vercel` writes `.vercel/output` and Vercel reads it through the Build Output API
- Environment variables: the Sanity pair plus `GROQ_API_KEY` (and the optional assistant variables above)

`vercel.json` contains redirect and deployment configuration. Be careful when changing it because regression tests assert specific redirect behavior.

## Agent Safety

- Check `git status --short` before editing and avoid overwriting user changes.
- Do not edit generated output in `dist/`, `.astro/`, `.vercel/`, `test-results/`, or `node_modules/`.
- Do not modify `.env` or `.env.local` unless explicitly asked.
- Keep changes narrowly scoped to the requested task.
- Prefer `rg` for searching.
- Use `package-lock.json` with npm; do not introduce another package manager lockfile.
- If adding dependencies, justify why they are needed and update `package-lock.json`.
- Before every commit, check whether the change makes `README.md`, `CLAUDE.md`, `AGENTS.md`, or `.gitignore` stale, and update them in the same commit if so.
- Do not add `Co-Authored-By` or any other AI attribution lines to commit messages or pull request descriptions.
