---
name: Nishant Kumar — Personal Portfolio
description: A dark, gravitational space-void interface with a single luminous purple accent.
colors:
  nebula-purple: "#9A70F5"
  void-black: "#000000"
  off-white: "#EAEAEA"
  signal-green: "#82FF9E"
  signal-green-bright: "#64F58D"
  surface-charcoal: "#1a1a1a"
  surface-charcoal-light: "#2a2a2a"
  border-graphite: "#454545"
typography:
  display:
    fontFamily: "Orbitron, sans-serif"
    fontSize: "clamp(2.25rem, 6vw, 6rem)"
    fontWeight: 400
    lineHeight: 1.1
    letterSpacing: "normal"
  label:
    fontFamily: "Exo 2, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: "0.05em"
  micro-label:
    fontFamily: "Exo 2, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.14em"
  body:
    fontFamily: "Exo 2, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  mono:
    fontFamily: "IBM Plex Mono, monospace"
    fontSize: "0.625rem"
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: "0.01em"
rounded:
  none: "0px"
  pill: "9999px"
  lg: "12px"
  xl: "16px"
  xxl: "24px"
components:
  button-bracket-primary:
    backgroundColor: "transparent"
    textColor: "{colors.off-white}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 22px"
  button-bracket-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.nebula-purple}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "10px 22px"
  card-default:
    backgroundColor: "{colors.surface-charcoal}"
    textColor: "{colors.off-white}"
    rounded: "{rounded.xl}"
    padding: "24px"
  nav-pill:
    backgroundColor: "transparent"
    textColor: "#d4d4d4"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
---

# Design System: Nishant Kumar — Personal Portfolio

## Overview

**Creative North Star: "The Event Horizon"**

The site reads as the edge of a black hole: an almost total void (`#000000`) with a single luminous gravity-well — the Nebula Purple accent — that everything else bends toward. The looping accretion-disk video behind the hero is not decoration bolted onto a generic dark theme; it is the thesis the rest of the system follows. Orbitron's angular, instrument-panel letterforms carry every headline like a readout on a spacecraft console, while Exo 2 — its designed companion face — handles everything meant to be read continuously, so the voice never fights itself between display and body copy.

Surfaces are frosted glass panels (`backdrop-blur-xl`, low-opacity borders) that sit flat and quiet against the void until touched: hover and focus are what summon the purple glow, the lift, the scale. Nothing announces itself at rest. This isn't minimalism for its own sake — it's gravity: attention is pulled toward the one accent color and toward whatever the visitor's cursor approaches, exactly like the `MagneticButton` component that lets icons physically drift toward the pointer.

Color stays almost monochrome by design. Signal Green is not a secondary brand color in general circulation — it appears exactly once per achievement metric (GPA, exam percentage) as a marker of verified fact, not decoration. Its rarity is what gives it meaning. Color is also always flat: no gradient ever fills text or a button, by explicit direction — the earlier gradient-text treatment on the hero name and achievement metrics has been replaced system-wide with solid color, matched to reference material (`inspo/components.jpg`, `inspo/button style.jpg`) that reads as flat instrument-panel chrome rather than soft marketing gloss.

**Key Characteristics:**
- Near-total void base (`#000000`) with one accent color in general use (Nebula Purple)
- Frosted-glass panels at rest; purple glow, scale, and lift only on hover/focus
- Orbitron for every headline and label-of-consequence; Exo 2 for everything continuous
- Pill-shaped (`rounded-full`) navigation and filter chips; sharp-cornered bracket buttons for actions; `rounded-2xl` content cards (The Pill-or-Sharp Rule)
- Signal Green reserved exclusively for verified achievement metrics; all color is flat, never gradient-filled (The Flat Rule)
- A persistent, site-wide "mission dossier" HUD chrome layer (hairline grid, corner registration marks, tracked micro-metadata, reticle motifs, bracket buttons) reinforces the Event Horizon on every page, not just the hero

## Colors

The palette is almost monochrome on purpose — void, off-white, and exactly one accent color in general circulation, with a second accent held in reserve for one specific job.

### Primary
- **Nebula Purple** (`#9A70F5`): The single accent in general circulation. Used for the solid hero name, primary CTA borders, card glow-on-hover, and every "this is interactive" signal in the system.

### Secondary
- **Signal Green** (`#82FF9E`) and **Signal Green Bright** (`#64F58D`): Reserved exclusively for real, verified achievement metrics — GPA, exam percentages — as a solid, bold-weight text color (`text-green font-semibold`). Never used decoratively or for general UI accenting.

### Neutral
- **Void Black** (`#000000`): The base surface for `html`/`body`. The system has no "dark gray" base — it is genuinely black, letting the video and glow read as the only light sources.
- **Off-White** (`#EAEAEA`): Primary text color and the primary-button fill.
- **Surface Charcoal** (`#1a1a1a`) / **Surface Charcoal Light** (`#2a2a2a`): Card and panel backgrounds, always at partial opacity over the void, never opaque.
- **Border Graphite** (`#454545`): Card borders, always at ~50% opacity — a hairline, not a frame.

### Named Rules
**The Rare Signal Rule.** Signal Green appears only on real, verifiable achievement metrics, as a flat solid color (never a gradient — see The Flat Rule). It never decorates a heading, a button, or a hover state — with one explicit, user-directed exception: the purple/green **Glitch** motion detail (see Elevation & Depth) uses Signal Green as a chromatic-split accent, not as a color fill. It never colors text or a surface; it only ever appears as a brief, corner-anchored RGB-split echo.

**The Flat Rule.** No gradient ever fills text, and no button is ever gradient-filled. Color is flat and solid everywhere it's read as color — the hero name, achievement metrics, and every button are solid Nebula Purple, solid Signal Green, or solid off-white. The only gradients left in the system are the low-opacity glass-panel tints on card backgrounds (translucency, not decoration) and the loader's progress-bar fill. Introduced by explicit user direction, replacing the system's earlier gradient-text treatment.

## Typography

**Display Font:** Orbitron (with sans-serif fallback)
**Body Font:** Exo 2 (with sans-serif fallback)

**Character:** Orbitron's geometric, angular letterforms carry the "space console" voice on every headline, page title, and the loader's HUD-style percentage counter. Exo 2 — Orbitron's designed companion on Google Fonts — takes over the instant text needs to be read rather than announced: navigation, tracked uppercase labels, and body prose.

### Hierarchy
- **Display** (400, `clamp(2.25rem, 6vw, 6rem)`, 1.1): Hero name, "About Me", page titles (My Projects / My Gallery / My Daily Drive).
- **Label** (500, 14px, tracking 0.05em, uppercase where used): Nav links, the loader's "Materialising Site..." caption, tracked captions.
- **Micro-label** (600, 11px, tracking 0.14em, uppercase, 50%-opacity off-white): Subordinate category labels inside a denser panel where a full Label role would compete with the panel's own heading — e.g. the About tech-stack group headings (Languages / Libraries / Frameworks / Software), which sit inside a card already titled by a Display-role heading.
- **Body** (400, 14px, line-height 1.6): About section prose, project/uses card descriptions. Keep prose short — cards are compact, not long-form.
- **Mono** (400, 10px, line-height 1.8, IBM Plex Mono): Real diagnostic/telemetry data only — viewport size, timezone, module count. Never body prose, never a label a proportional face could carry.

### Named Rules
**The Two-Voice Rule.** Two type families carry the whole visual voice: Orbitron for anything that announces, Exo 2 for anything that's read. No italics. A third family — IBM Plex Mono — is permitted under the rule's own escape clause ("a role only a third voice could perform"): it exists solely for the About telemetry readout, where genuine measurement data (`SYS.CLIENT VIEWPORT 1440×900`) needs monospace alignment that a proportional face can't give it. Mono never appears anywhere else — not in a heading, not in body copy, not as a stylistic flourish.

## Layout

Single-column, full-viewport sections (`min-h-screen` / `min-h-dvh`) stacked vertically per public route. Home opens with the full-height Event Horizon video hero and flows into a three-act non-bento About composition: an asymmetric 5+7 Editorial Manifesto spread, an interactive `OrbitalStack` gravitational constellation (with an accessible Index fallback), and a vertical `TrajectoryTimeline`. Subpages replace repetitive card grids with purposeful editorial views: `Projects` uses a 7+5 split-index Mission Ledger paired with a sticky live preview viewport and slide-over `ProjectDossierDrawer`; `Uses` uses an 8+4 grouped Equipment Specification Ledger paired with a sticky Preview Bay; `Tools` pairs a live Supabase-backed utility directory with an interactive Event Horizon & ML Compute Lab; `Gallery` uses a 1/2/3/4-column responsive CSS masonry grid with an accessible `GalleryLightbox`. Density stays editorial and generous, anchored by `border-white/10` hairline structural dividers rather than boxed cards.

Global roots (`html`, `body`, `main`) intentionally use `overflow-x: clip` rather than `overflow-x: hidden` so sticky desktop preview columns (`About` Manifesto, `Projects` Preview, `Uses` Preview Bay) stay anchored during vertical scroll.

Every public page shares two structural layers on top of its own content: the global `HudChrome` (mounted once in `App.jsx` for public routes) and, for the four non-Home public pages, the shared `PageHeader` pattern (tracked eyebrow + Display-role title + optional subtitle/metadata + faint reticle ring) plus `CosmicCanvas` (ambient starfield, pointer gravity well, and subtle off-center singularity). The Supabase-authenticated `/admin` Mission Control CMS omits `HudChrome`, `TargetCursor`, `CosmicCanvas`, `Navbar`, and `Footer` so inputs, focus management, and drag-and-drop uploads operate cleanly.

## Elevation & Depth

This system is flat by default and uses glow, not shadow, to signal depth. Cards and panels sit on frosted glass (`backdrop-blur-xl`/`backdrop-blur-3xl`) with a hairline border — there is no resting `box-shadow` establishing a base elevation. Depth appears only as a response to interaction: hover lifts a card (`translateY(-5px)`, `scale(1.02)`) and summons a soft purple glow (`box-shadow: 0 20px 40px rgba(154, 112, 245, 0.15)`, or the `shadow-bright-purple/50` utility). The nav pill, mobile menu overlay, and gallery filter bar use blur for separation from the video background instead of shadow.

### Shadow Vocabulary
- **Hover glow** (`box-shadow: 0 20px 40px rgba(154, 112, 245, 0.15)`): Project/Uses card hover — the primary "this responded to you" signal.
- **Bright accent glow** (`shadow-bright-purple/50`): About's tech-stack tiles on hover.
- **CTA glow** (`hover:shadow-lg hover:shadow-[#9A70F5]/25`): Live Demo button hover.

### Named Rules
**The Gravitational Rule.** Surfaces are flat and matte at rest. Purple glow and lift appear only as a direct response to hover or focus — nothing in this system announces itself until it's touched, exactly like the `MagneticButton` component physically pulling icons toward the cursor.

**The Glitch.** A brief purple/Signal-Green chromatic-split echo (two 1-2px offset colored shadows plus a 1px jitter), signature to this system's HUD chrome. On `HudChrome`'s four fixed corner brackets it fires ambiently — a short flicker roughly every 7s, staggered per corner so the four never glitch in sync, reading as independent sensor noise rather than a single repeating beat. On `Card`'s target-lock corners it fires exactly once, on hover, as part of the lock-on: `opacity: 0.3` at rest → glitch flash → settles to a solid bright bracket. Never applied to text or fills, only to the corner-bracket motif, and never on more than one component family's corners without reason.

**The Reduced-Motion Rule.** The instrument stays alive by default, but the whole motion system collapses to a calm still frame when the visitor requests `prefers-reduced-motion: reduce` — and this is honored at every layer, not just in CSS. Framer Motion respects it globally via `<MotionConfig reducedMotion="user">` in `App.jsx` (transforms drop, opacity fades stay); an unlayered CSS media query dampens the looping HUD glitch/pulse keyframes to a visible end-state; the GSAP `TargetCursor` spin and the typewriter cursor blink are gated off; the `FuzzyText` canvas is painted once, crisp and still; and `VideoBg` freezes the accretion-disk footage on a representative still frame (`autoPlay`/`loop` off, seeked and paused) rather than looping. Any new motion must add a reduced-motion path — a looping or auto-advancing effect that ignores the preference is a defect, not atmosphere.

## Shapes

Three shape languages coexist, each doing a distinct job. Fully-pill (`rounded-full`) marks the site's *persistent* controls — the nav capsule, the mobile menu button, `CategoryFilter` pills, and lab parameter selectors — things that are always present or continuously selectable. Sharp, unrounded corners (`0px`) mark *action* buttons (View Resume, Github, Live Demo, Open Dossier, Launch), editorial ledger rows, sticky preview bays, drawers, and Mission Control CMS panels. `rounded-2xl` (16px) remains available for standalone reading cards when used (`Card.jsx`). Borders are hairline and low-opacity (`border-white/10`, `border-[#454545]/50`, `border-white/25`) rather than solid frames — they separate obsidian glass from the void without competing with it.

### Named Rules
**The Pill-or-Sharp Rule.** A control is either fully-pill (persistent, always visible — nav, filter chips, tab/lab selectors) or fully square-cornered (an action you take once, editorial rows/ledgers, drawers, and Mission Control panels). Nothing in between — no `rounded-md`, no `rounded-lg`. The two shape languages should never blur into each other, and a panel's shell shape doesn't dictate the shape of persistent controls living inside it.

## Components

### Bracket Buttons (signature component)
Replaced the earlier pill/gradient buttons system-wide, directly modeled on `inspo/button style.jpg`'s `[ START ]`-style terminal menu. `.btn-bracket` in `src/index.css`, used by `Button.jsx` (hero "View Resume") and `Card.jsx`'s "Github"/"Live Demo".
- **Shape:** Sharp corners (`0px`, see The Pill-or-Sharp Rule), transparent at rest.
- **Bracket glyphs:** `[` and `]` flank the label as `::before`/`::after` content, dim (40% opacity) at rest, brightening and nudging outward (`translateX(±3px)`) on hover — the interaction feedback that replaces the old `whileHover={{scale:1.02}}` bounce; this system doesn't scale on hover anymore, it opens.
- **Corner tick:** An 8px corner-bracket accent (top-left), reusing the same visual language as `Card`'s target-lock corners and `HudChrome`'s registration marks — invisible at rest, `opacity: 1` on hover. This is the detail that ties buttons into the rest of the corner-bracket motif.
- **`--primary`** (View Resume, Live Demo): solid off-white text at rest; hover fills the box solid Nebula Purple with white text and a Signal Green corner tick.
- **`--ghost`** (Github): solid Nebula Purple text at rest, transparent fill; hover adds a faint purple wash and a Nebula Purple corner tick.
- Flat, solid color only — no gradient fill (see The Flat Rule).

### Cards / Containers
- **Corner Style:** `rounded-2xl` (16px), with an extra `rounded-bl-2xl` accent on project/uses cards.
- **Background:** Low-opacity gradient over Surface Charcoal (`from-[#9A70F5]/20 to-transparent` on project/uses cards; `from-[#1a1a1a]/80 via-[#2a2a2a]/60` on the default variant), always translucent over the void — never opaque.
- **Shadow Strategy:** Flat at rest; see Elevation & Depth's Gravitational Rule.
- **Border:** Hairline `border-[#454545]/50`.
- **Internal Padding:** 24px (`p-6`).
- **Target-lock corners:** Two 14px purple corner brackets (top-left, bottom-right), faint (`opacity: 0.3`) at rest, glitching to a solid bright bracket on hover — see The Glitch.
- **Category tag:** An optional Micro-label badge (top-right, Nebula Purple at 70% opacity) surfacing the item's real first category from Supabase data (`tool.categories[0]`) — factual metadata, not decoration.

### Navigation
- **Style:** Floating pill capsule, centered, `border-white/30` hairline, `backdrop-blur-xl`, fixed to viewport top.
- **Typography:** Label role, uppercase, `font-sub-head` (Exo 2).
- **States:** Default `text-neutral-300`; hover/active shift to Nebula Purple with a weight bump to bold — color and weight change together, not color alone. Active and inactive carry *mutually exclusive* weights (`font-bold` vs `font-medium`), never both on one element, so the bump actually fires.
- **Mobile:** Full-screen blurred takeover (`backdrop-blur-2xl` over `bg-black/50`) with giant (`text-6xl`/`text-7xl`) stacked uppercase links, vertically centered into the thumb zone, not a slide-out drawer. It is a **real modal**: `role="dialog"` + `aria-modal="true"`, focus moves to the close button (top-right) on open and returns to the hamburger on close, `Tab` is trapped within it, `Escape` closes it, and `body` scroll is locked while open.
- **Accessibility:** The `<nav>` carries `aria-label="Primary"`; the icon-only hamburger and close buttons have `aria-label`s, and the hamburger exposes `aria-expanded` + `aria-controls`. Icon links elsewhere (About's GitHub/LinkedIn) name themselves via `aria-label`, with the inner image marked decorative.

### Magnetic Button (signature component)
A physics-based wrapper (`framer-motion` spring, `mass: 0.1`) that lets icons and social links drift toward the cursor as it approaches, then spring back on mouse-leave. This is the system's most literal expression of its own North Star — content behaving as if pulled by a nearby gravity well — and should be reused for any new small interactive icon/CTA rather than reinvented.

### Target Cursor (signature component, `TargetCursor.jsx`)
A GSAP-driven reticle that replaces the system cursor site-wide (mounted once in `App.jsx`, pointer-tracked). At rest it is deliberately quiet: a hairline (`1.5px`) four-corner bracket in dim off-white (`rgba(234,234,234,0.7)`) that sweeps in a slow, calm rotation (`spinDuration` 8s — not a fidgety twirl). When it approaches any `.cursor-target` element it *locks on*: the spin stops, the brackets snap to the element's corners and turn solid Nebula Purple — the same "target acquired" payoff as `Card`'s corners, and the system's clearest gravity-well gesture. Restraint is the rule here: the drama lives in the lock-on, never in the resting state. Hidden entirely on touch/small screens (there is no cursor to replace), and under reduced motion it stops spinning while still tracking the pointer.

### Focus Ring (accessibility treatment)
Because the custom cursor hides the system pointer, keyboard focus needs a clear, on-system indicator. A single global `:focus-visible` rule draws a 2px Nebula-Purple outline (`rgba(154,112,245,0.9)`) with a 2px offset — never the browser-default blue, and only for keyboard focus, not mouse clicks. It is the one focus treatment for the whole site; don't leave interactive elements on the UA default.

### HUD Chrome (signature system layer)
A fixed, `pointer-events-none`, site-wide atmosphere layer (`HudChrome.jsx`) mounted once in `App.jsx`, sitting above the void/video (z-index 1) and below all real content and nav (z-index 2+): a 64px hairline purple grid (`rgba(154,112,245,0.05)`), a faint SVG-noise grain (`opacity 0.035`, `mix-blend-mode: overlay`), four 20px corner registration brackets that fade in staggered on mount and ambiently glitch (The Glitch, staggered per corner, ~every 7s), and two bottom-edge micro-metadata readouts — `Odisha, India` (bottom-left, factual) and a live `HH:MM:SS UTC` clock with a pulsing Signal Green status dot (bottom-right, factual and genuinely live, never a fabricated "online" claim). This is what makes the Event Horizon read as a persistent instrument, not just a hero decoration — inspired by mission-dossier / HUD poster references the user provided directly (grid overlays, corner reticles, tracked metadata, and terminal/glitch chrome are load-bearing parts of that reference set, not incidental).

### Page Header & Category Filter (`PageHeader.jsx`, `CategoryFilter.jsx`)
`PageHeader.jsx` — the tracked micro-label eyebrow (Nebula Purple, 80% opacity), responsive blur-in Display-role title (`FuzzyText`), optional subtitle, and optional mono metadata line (`meta`), with a faint two-ring reticle (`rgba(154,112,245,0.12)` / `0.08`) centered behind it (`z-index: -1`, non-interactive). Used identically on Projects ("Mission Archive // AI & Systems"), Uses ("Equipment Manifest // Daily Drive"), Gallery ("Visual Archive // Optics & 3D"), and Tools ("Orbital Utilities // AI & Space Lab").

`CategoryFilter.jsx` provides the shared `rounded-full` filter capsule with Framer Motion `layoutId` pill indicators, per-category count badges, and an optional search input across About (`OrbitalStack`, `TrajectoryTimeline`), Projects, Tools, Uses, and Gallery (pinned at the viewport bottom on Gallery).

### About Composition (`About.jsx`, `OrbitalStack.jsx`, `TrajectoryTimeline.jsx`)
Replaced the legacy bento grid with a three-act editorial architecture:
- **Act I — Editorial Manifesto:** Asymmetric 5+7 column spread separated by `border-white/10` hairline rules. Left column (`lg:sticky lg:top-28`) holds eyebrow, Orbitron headline, factual metadata strip (Signal Green GPA), and magnetic social links; right column holds concise prose and three hairline Focus Vectors.
- **Act II — Orbital Tech Stack (`OrbitalStack.jsx`):** Concentric SVG gravitational rings around an Event Horizon core (`r = 0`) plotting Supabase `techstack` icons across inner (languages), mid (libraries/frameworks), and outer (software) orbits, paired with a radial lock-on beam and live Node Telemetry Readout plus a toggleable hairline Specification Index (and automatic Index view below `md`).
- **Act III — Orbital Trajectory (`TrajectoryTimeline.jsx`):** Filterable vertical Nebula Purple timeline spine presenting verified experience and academic credentials with Signal Green metrics.

### Showcase Ledgers, Labs & Lightbox
- **Projects (`Projects.jsx`, `ProjectDossierDrawer.jsx`):** Optional Featured Mission spotlight, 7-column hairline Mission Ledger + 5-column sticky live Preview Viewport (cover image or deterministic seeded orbital/neural SVG signature), and an accessible slide-over `ProjectDossierDrawer`.
- **Uses (`Uses.jsx`):** Category-grouped Equipment Specification Ledger paired with a sticky 4-column live Preview Bay on desktop and inline expand-on-tap rows on mobile, avoiding `mousemove` state updates.
- **Tools (`Tools.jsx`):** Live Supabase-backed Tools Directory + interactive Event Horizon & ML Compute Lab (LLM VRAM Estimator and Black Hole Schwarzschild / Photon Sphere / ISCO calculator with live cross-section SVG).
- **Gallery (`Gallery.jsx`, `GalleryLightbox.jsx`):** Responsive CSS masonry archive opening an accessible keyboard-navigable lightbox (`ArrowLeft` / `ArrowRight` / `Escape`).
- **Cosmic Canvas (`CosmicCanvas.jsx`):** Lightweight 60fps pointer-reactive deep-space starfield, neural-synapse filaments, and subtle singularity halo mounted behind subpages (with reduced-motion single-frame static fallback).
- **Mission Control CMS (`/admin`, `src/pages/Admin.jsx`, `src/components/admin/`):** Supabase-Auth-protected console supporting full CRUD across `projects`, `uses`, `tools`, `gallery`, and `techstack`, drag-and-drop bucket-aware Storage uploads, schema health diagnostics, and an in-app SQL Setup Guide synced to `supabase/schema.sql`.

### Hero Composition (Home only)
The hero is the system's one unrepeated moment, staged as a single orchestrated reveal (one `heroReveal` parent with `staggerChildren`/`delayChildren`, an exponential ease-out, so telemetry → name → tagline → CTA cascade in together). Its parts:
- **Name:** solid Nebula-Purple Orbitron over the looping accretion-disk video. Because the name crosses the disk's brightest band, a localized radial scrim sits *behind* the headline block (`.hero-content::before`, a soft black ellipse) as a legibility backdrop — never a gradient on the type itself (The Flat Rule holds); solve name legibility with a backdrop, not by tinting the letters.
- **Typewriter tagline:** `TextType.jsx` types factual role self-descriptors one character at a time beneath the name, with a blinking Nebula-Purple cursor (`_`). Its slot reserves a fixed min-height so the CTA never shifts as lines wrap or clip. This replaced the earlier per-word rotating-text treatment.
- **CTA:** the `--primary` bracket button ("View Resume") paired with the `--ghost` bracket link ("Explore Projects"), plus a subtle bottom descent cue (`SCROLL // DESCEND PAST HORIZON`).

### Target-Lock Corners (panel & card hover accent)
Two 14px purple corner brackets (top-left, bottom-right) on `Card.jsx` and sticky preview viewports (`Projects`, `Uses`, `Tools`), `opacity: 0.3` at rest and glitching to solid bright brackets on `group-hover` — obeying the Gravitational Rule.

### Telemetry Readout (signature component, `TelemetryBlock.jsx`)
A small, dim (`rgba(234,234,234,0.4)`), Mono-role diagnostic block rendered on `#hero` (`.hero-telemetry`, top-left, `Home.jsx`) surfacing real browser/session state: viewport dimensions, origin, render stack, and live UTC time. Every line reads real client/session state, never invented copy, and is desktop-only (`hidden lg:block`, `aria-hidden="true"`).

### Named Rules
**No Repeated Telemetry.** Every `TelemetryBlock` instance on a page must show content none of the others show. If two could ever be on-screen together, identical lines would read as a bug, not atmosphere.

On `#hero`, the block additionally carries a scroll-linked lag: `useScroll()` + `useTransform(scrollYProgress, [0,1], [0,140])` drives its `y`, on top of its normal in-flow scroll movement — it's an `absolute`-positioned child of `#hero` (not `fixed`), so it scrolls away with the hero naturally, just arriving late, reading as a HUD overlay that hasn't quite caught up with the page. Same `useScroll` pattern `VideoBg.jsx` already uses for its scale/opacity hero effect — no new scroll-tracking mechanism introduced.

## Do's and Don'ts

### Do:
- **Do** use full pill shape (`rounded-full`) for persistent controls — nav, filter chips.
- **Do** use sharp, unrounded corners for action buttons — View Resume, Github, Live Demo (**The Pill-or-Sharp Rule**).
- **Do** use `rounded-2xl` for anything readable — cards, panels.
- **Do** keep surfaces flat and matte at rest; let hover/focus summon glow and lift (**The Gravitational Rule**).
- **Do** keep Signal Green exclusive to verified achievement metrics, as flat solid color (**The Rare Signal Rule**).
- **Do** pair Orbitron (announces) with Exo 2 (reads) and nothing else (**The Two-Voice Rule**).
- **Do** give every new page a `PageHeader` (eyebrow + title + reticle) instead of a one-off `<h1>` — cohesion across pages depends on reusing it, not restyling it per page.
- **Do** keep HUD chrome (grid, grain, corner brackets, metadata) factual or purely atmospheric — the live clock is real time, the location is real; never dress up a fabricated status claim as chrome.
- **Do** keep IBM Plex Mono scoped to genuine measurement/telemetry data only (**The Two-Voice Rule**'s narrow exception) — never a heading, never body copy.
- **Do** give every new animation a reduced-motion path — under `prefers-reduced-motion` the whole system settles to a still frame (**The Reduced-Motion Rule**).
- **Do** use the single global Nebula-Purple `:focus-visible` ring for keyboard focus — the custom cursor hides the system pointer, so visible focus is non-negotiable.
- **Do** solve hero/overlay name legibility with a backdrop scrim behind the text, never by tinting or gradient-filling the letters (**The Flat Rule**).

### Don't:
- **Don't** add a resting `box-shadow` for structural elevation — this system has none; depth is glow-on-interaction only.
- **Don't** introduce a third accent hue. The palette is void + off-white + one purple in general use + one green held in reserve.
- **Don't** use italic type anywhere — the codebase uses none, on either family.
- **Don't** make a card or panel background opaque — surfaces stay translucent over the void, or the black-hole read collapses into an ordinary dark theme.
- **Don't** fill text or a button with a gradient — solid color only (**The Flat Rule**). The only gradients left are card glass-panel tints and the loader's progress fill.
- **Don't** round the corners of an action button, or leave a persistent control's corners sharp — the two shape languages don't mix (**The Pill-or-Sharp Rule**).
- **Don't** invent or embellish a telemetry/diagnostic value — every `.telemetry-block` line must read from real browser/session state, or it doesn't ship.
- **Don't** ship a looping or auto-advancing effect that ignores `prefers-reduced-motion` — every motion layer already honors it, and a new one that doesn't is a defect.
- **Don't** leave interactive elements on the browser-default (blue) focus outline — the on-brand purple `:focus-visible` ring is the system's one focus treatment.
