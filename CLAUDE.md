# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Personal portfolio website for Nishant Kumar (notsoshant.org) — React 19 + Vite, deployed on Vercel.

## Commands

```bash
npm run dev       # start Vite dev server
npm run build     # production build to dist/
npm run preview   # preview the production build locally
npm run lint      # eslint .
```

There is no test suite configured in this repo.

## Environment

Requires a `.env` file (gitignored) with:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
VITE_BASE_PATH=...   # optional, overrides the Vite base path
```

`vite.config.js` sets `base` to `/` in dev and `/personal-website/` in production builds unless `VITE_BASE_PATH` overrides it — keep this in mind if links/assets appear broken only in production builds.

## Architecture

**Data layer: Supabase + curated local manifests.** Content (projects, uses/gear, tools, tech stack, gallery images) is fetched and managed at runtime through `src/lib/dataService.js`, which wraps five tables (`projects`, `uses`, `tools`, `techstack`, `gallery`) via `src/lib/supabaseClient.js`. Every fetch function normalizes the DB column `description` to also expose `desc` (`normalizeRow()` in `dataService.js`) while keeping `description` intact for CRM forms. `dataService.js` also provides authenticated CRUD (`createRecord`, `updateRecord`, `deleteRecord`), storage helpers (`uploadStorageFile`, `deleteStorageFile`), auth helpers (`getAuthSession`, `onAuthStateChange`, `signInAdmin`, `signOutAdmin`), and `checkSchemaHealth()`. The idempotent database + RLS + storage migration lives in `supabase/schema.sql`. Stale copies of the legacy JSON data still live in `src/data/*.json` and are **no longer imported anywhere** — manage content through the `/admin` CRM or Supabase instead. Meanwhile, `src/data/expandedTechStack.js` exports `EXPANDED_TECH_STACK` and `mergeTechStack()`, supplying an expanded built-in stack (including Java, Kotlin, Rust, Wear OS, HEWN stack, ML/vision libraries, and web/ops tools) merged cleanly with live Supabase `techstack` rows in `OrbitalStack.jsx`. Similarly, `src/pages/Tools.jsx` features the built-in **Vibe-Code Hardening Skills** (`R3Nexe/vibe-code-checklist`) entry and deduplicates/merges any matching Supabase `tools` row by `repo_link` or title.

**Two separate Supabase Storage helpers exist and are not interchangeable:**
- `src/lib/imageFetch.js` → `getPublicUrl(path)` — reads from the **`gallery`** bucket, used by `Gallery.jsx` and the Gallery manager in `EntityManager.jsx`.
- `src/lib/assets.js` → `publicUrl(path)` — reads from the **`assets`** bucket, used by `VideoBg.jsx` (`videos/smooth.webm`), `About.jsx`, `OrbitalStack.jsx`, `ProjectDossierDrawer.jsx`, `Uses.jsx`, `Tools.jsx`, and the corresponding asset managers in `EntityManager.jsx`.

When adding a feature that serves files from Supabase Storage, check which bucket the asset actually lives in before picking a helper, and pass external `http(s)://` or `/`-rooted URLs through directly without wrapping them.

**Pages fetch their own data.** Each public page component (`Projects.jsx`, `Tools.jsx`, `Gallery.jsx`, `Uses.jsx`, `About.jsx`) calls the relevant `dataService.js` fetch function in a `useEffect`, holds the result in local state, and filters client-side by category/search. Follow this same per-page fetch-and-filter pattern for new data-driven pages rather than introducing a global store.

**Routing & App Shell** is `react-router-dom` (`BrowserRouter`) wired up in `src/App.jsx`: `/`, `/projects`, `/tools` (built-in Vibe-Code Hardening Skills + live Supabase tools directory + interactive LLM VRAM Estimator & Black Hole Schwarzschild Lab), `/uses`, `/gallery`, `/admin` (Supabase-Auth Mission Control CRM), and `/crm` (redirects to `/admin`). `App.jsx` wraps routes in `SiteReadyContext.Provider` (`!isLoading`) and `ToastProvider`, mounts `BlackHoleTransition` (WAAPI click-intercepting singularity route transition, bypassed on `/admin`, `/crm`, external/modified clicks, and `prefers-reduced-motion`), `RulerScrollbar` (right-edge 101-tick precision scrollbar with Home landmark anchors `#hero`, `#about-manifesto`, `#about-stack`, `#about-trajectory`), `CosmicCanvas` on non-Home public routes, and `Footer` on public routes. For `/admin` and `/crm`, `App.jsx` toggles the `admin-native-scroll` class on `documentElement`/`body` and disables `Loader`, `Navbar`, `HudChrome`, `RulerScrollbar`, `BlackHoleTransition`, `TargetCursor`, `CosmicCanvas`, `Footer`, and `ScrollEdgeBlur` so forms, native scrollbars, crisp non-phosphor inputs, and drag-and-drop behave natively. Add new public routes in `App.jsx`, `src/components/Navbar.jsx`, `src/components/BlackHoleTransition.jsx`, and `src/components/Footer.jsx`.

**Route loading:** `Home`, `Projects`, `Tools`, `Uses` and `Gallery` are imported eagerly in `src/App.jsx`; only `Admin` is `React.lazy`, wrapped in `<Suspense fallback={<AsciiPageSkeleton label="Loading Mission Control" />}>`. Keep public routes eager: React Router v7 wraps navigation in `startTransition`, and a `React.lazy` public route stalls the transition on the old page until its chunk loads.

**Black-hole route transition:** `BlackHoleTransition.jsx` runs a WAAPI expand (`EXPAND_MS = 260`) before navigation and a shrink (`SHRINK_MS = 300`) after it. `src/lib/singularityGeometry.js` supplies the anchor per page via `getSingularityAnchor()`: Home anchors on the viewport center, or on the live `[data-black-hole-core]` circle in `OrbitalStack.jsx` when it is on screen; subpages anchor on the `CosmicCanvas` singularity (`SUBPAGE_SINGULARITY`). Change the anchor ratios in `singularityGeometry.js` and the `CosmicCanvas` singularity together so the transition keeps matching the visible black hole.

**ASCII loading system:** `src/components/AsciiSkeletons.jsx` wraps the `ascii-reveal` package (theme variables `--ascii-*` and `--ars-radius: 0px` in `:root` of `src/index.css`, accent `#9A70F5`) and respects `prefers-reduced-motion`. Exports: `AsciiReveal` (decode-in wrapper; pass `loading`), `AsciiSkeleton`, `AsciiPageSkeleton` (Suspense fallback), `AsciiFilterSkeleton`, `AsciiLedgerSkeleton`, `AsciiToolsSkeleton`, `AsciiGallerySkeleton` and `AsciiMediaSkeleton` (used by `LazyImage.jsx` with a seed derived from `src`). Pages render the matching skeleton while data loads and wrap loaded content in `<AsciiReveal loading={...} preset="decode" duration="fast">`; skeletons reserve the same `min-h` as the loaded UI so nothing shifts. Do not reintroduce gray pulse placeholders.

**Layout:** public pages are full-bleed and edge-to-edge, not centered in a `max-w-7xl` column. Use `w-full px-5 sm:px-8 lg:px-12 lg:pr-20` (the extra right padding keeps content clear of `RulerScrollbar`) and `align="left"` on `PageHeader` / `CategoryFilter` (`.page-header--left` in `src/index.css`). `Uses` and `Projects` show an Awwwards-style `FloatingCursorPreview` that follows the pointer over ledger rows and renders supporting photos, muted looping videos, or a procedural fallback when a row has no media.

**Loading screen** (`Loader.jsx`) gates initial mount on public routes via `isLoading` state in `App.jsx`, wrapped in `framer-motion`'s `AnimatePresence` (skipped when navigating straight to `/admin` or `/crm`).

**Error logging is verbose and structured by design**, not an accident to clean up. Nearly every data-fetching path (Supabase client init, `dataService.js`, `VideoBg.jsx`, `Projects.jsx`, `Tools.jsx`, `Uses.jsx`, `Gallery.jsx`, `About.jsx`, `OrbitalStack.jsx`) logs a structured object (`{timestamp, context, error, severity, impact, solution}`) to the console with a distinguishing emoji prefix per domain. `src/lib/errorLogger.js` defines the shared factory (`createErrorLogger`) and helpers (`setupGlobalErrorHandling`, `getUserFriendlyMessage`).

**Styling**: Tailwind CSS v4 via the `@tailwindcss/vite` plugin (no `tailwind.config.js` — theme is defined inline in `src/index.css` using `@theme`, `@utility`, and `@layer components`). Custom easing tokens (`--ease-out`, `--ease-in-out`, `--ease-drawer`), design tokens (`--color-bright-purple`, `--font-head`, etc.), and utility classes (`flex-center`, `col-center`, `abs-center`, `.btn-bracket`, `.manifest-row`) live there. Public routes (`body:not(.admin-native-scroll)`) receive subtle analog CRT phosphor `text-shadow` softness paired with `.hud-scanlines`, `.hud-vignette`, and `.hud-grain` (`0.062`) to blend typography naturally with the accretion-disk video, while native scrollbars are hidden on public pages and restored via `html.admin-native-scroll`. `#hero` uses `min-h-svh`, and global roots (`html`, `body`, `main`) keep `overflow-x: clip` (not `overflow-x: hidden`) so `position: sticky` keeps working in `About`'s Manifesto column (`#about-manifesto`). `Projects` and `Uses` no longer have sticky preview columns: they are full-width 5-column editorial indexes paired with `FloatingCursorPreview` (portaled to `document.body`; photos, muted looping videos or procedural SVG fallbacks).

**CI**: `.github/workflows/keep-alive.yml` pings a `keep_alive` Supabase table every 3 days via `workflow_dispatch`/cron to prevent the free-tier Supabase project from pausing due to inactivity. It relies on `SUPABASE_URL`/`SUPABASE_ANON_KEY` GitHub secrets, separate from the local `.env`.

**Vercel**: `vercel.json` rewrites all paths to `/` for client-side routing (SPA fallback).
