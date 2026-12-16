const localIcon = (name) => `${import.meta.env.BASE_URL}tech/${name}.svg`;

export const EXPANDED_TECH_STACK = [
  // Languages
  {
    id: "exp-python",
    name: "Python",
    short: "PY",
    type: "language",
    icon: localIcon("python"),
    desc: "Machine learning, computer vision, RAG pipelines, and backend automation.",
  },
  {
    id: "exp-typescript",
    name: "TypeScript",
    short: "TS",
    type: "language",
    icon: localIcon("typescript-icon"),
    desc: "Type-safe application logic across Next.js, React Native, and shared domain cores.",
  },
  {
    id: "exp-javascript",
    name: "JavaScript",
    short: "JS",
    type: "language",
    icon: localIcon("javascript"),
    desc: "Interactive web interfaces, canvas physics, and browser tooling.",
  },
  {
    id: "exp-java",
    name: "Java",
    short: "JV",
    type: "language",
    icon: localIcon("java"),
    desc: "Object-oriented systems programming and core computer science fundamentals.",
  },
  {
    id: "exp-kotlin",
    name: "Kotlin",
    short: "KT",
    type: "language",
    icon: localIcon("kotlin-icon"),
    desc: "Native Android and Wear OS companion development for HEWN.",
  },
  {
    id: "exp-rust",
    name: "Rust",
    short: "RS",
    type: "language",
    icon: localIcon("rust"),
    desc: "High-throughput systems utilities and disk analysis tooling (diskmap).",
  },
  {
    id: "exp-sql",
    name: "SQL",
    short: "SQL",
    type: "language",
    icon: localIcon("file-type-sql"),
    desc: "Relational modeling, RLS policies, and local-first query optimization.",
  },
  {
    id: "exp-html",
    name: "HTML5",
    short: "HTM",
    type: "language",
    icon: localIcon("html-5"),
    desc: "Semantic accessible document structure across web apps.",
  },
  {
    id: "exp-css",
    name: "CSS3",
    short: "CSS",
    type: "language",
    icon: localIcon("css-3"),
    desc: "Modern layout primitives, custom animations, and responsive optical styling.",
  },

  // Libraries
  {
    id: "exp-react",
    name: "React",
    short: "RCT",
    type: "library",
    icon: localIcon("react"),
    desc: "Declarative component architecture powering web portfolios and dashboards.",
  },
  {
    id: "exp-react-native",
    name: "React Native",
    short: "RN",
    type: "library",
    icon: localIcon("react"),
    desc: "Native mobile UI and 60fps gesture pipelines behind HEWN.",
  },
  {
    id: "exp-pytorch",
    name: "PyTorch",
    short: "PT",
    type: "library",
    icon: localIcon("pytorch-icon"),
    desc: "Neural network training, transfer learning, and vision model experimentation.",
  },
  {
    id: "exp-mediapipe",
    name: "MediaPipe",
    short: "MP",
    type: "library",
    icon: localIcon("mediapipe"),
    desc: "Real-time hand tracking, pose landmarks, and face detection inference.",
  },
  {
    id: "exp-threejs",
    name: "Three.js",
    short: "3JS",
    type: "library",
    icon: localIcon("threejs"),
    desc: "Interactive 3D scenes, React Three Fiber viewports, and WebGL shaders.",
  },
  {
    id: "exp-gsap",
    name: "GSAP",
    short: "GSP",
    type: "library",
    icon: localIcon("gsap-dark"),
    desc: "Precision cursor choreography, scroll triggers, and timeline motion.",
  },
  {
    id: "exp-framer-motion",
    name: "Framer Motion",
    short: "FM",
    type: "library",
    icon: localIcon("framermotion"),
    desc: "Spring physics, shared layout indicators, and reduced-motion-safe reveals.",
  },
  {
    id: "exp-pandas",
    name: "Pandas",
    short: "PD",
    type: "library",
    icon: localIcon("pandas-icon"),
    desc: "Dataset cleaning, exploratory telemetry, and ML feature preprocessing.",
  },
  {
    id: "exp-drizzle",
    name: "Drizzle ORM",
    short: "DRZ",
    type: "library",
    icon: localIcon("drizzle-orm-icon"),
    desc: "Type-safe schema migrations and local SQLite persistence in HEWN.",
  },
  {
    id: "exp-zustand",
    name: "Zustand",
    short: "ZST",
    type: "library",
    icon: localIcon("zustand"),
    desc: "Lean client state stores across mobile workout and web planning flows.",
  },
  {
    id: "exp-lancedb",
    name: "LanceDB",
    short: "LDB",
    type: "library",
    icon: localIcon("lancedb-icon"),
    desc: "Local vector indexing and hybrid semantic retrieval for Code RAG.",
  },

  // Frameworks & Runtimes
  {
    id: "exp-nextjs",
    name: "Next.js",
    short: "NX",
    type: "framework",
    icon: localIcon("nextjs-icon"),
    desc: "App Router web apps, macrocycle planners, and edge API endpoints.",
  },
  {
    id: "exp-expo",
    name: "Expo",
    short: "EXP",
    type: "framework",
    icon: localIcon("expo-icon"),
    desc: "Native Android builds, EAS OTA updates, and Wear integration for HEWN.",
  },
  {
    id: "exp-wear-os",
    name: "Wear OS / Compose",
    short: "WOS",
    type: "framework",
    icon: localIcon("wearos"),
    desc: "Jetpack Compose wrist companion app syncing live gym sets with HEWN.",
  },
  {
    id: "exp-tailwind",
    name: "Tailwind CSS",
    short: "TW",
    type: "framework",
    icon: localIcon("tailwindcss-icon"),
    desc: "Token-driven utility styling across dark-mode and editorial interfaces.",
  },
  {
    id: "exp-nativewind",
    name: "NativeWind",
    short: "NW",
    type: "framework",
    icon: localIcon("nativewind"),
    desc: "Utility styling unified between HEWN mobile screens and web.",
  },
  {
    id: "exp-nodejs",
    name: "Node.js",
    short: "NOD",
    type: "framework",
    icon: localIcon("nodejs-icon"),
    desc: "Server runtimes, build tooling, CLI automations, and API scripts.",
  },
  {
    id: "exp-vite",
    name: "Vite",
    short: "VT",
    type: "framework",
    icon: localIcon("vite-icon-dark"),
    desc: "Fast ESM bundling, route chunk splitting, and rapid local dev servers.",
  },
  {
    id: "exp-supabase",
    name: "Supabase",
    short: "SB",
    type: "framework",
    icon: localIcon("supabase-icon"),
    desc: "Postgres databases, Auth, RLS policies, and Storage backing site & app sync.",
  },
  {
    id: "exp-sqlite",
    name: "SQLite",
    short: "SQLT",
    type: "framework",
    icon: localIcon("sqlite"),
    desc: "Offline-first on-device storage with deterministic sync for HEWN.",
  },
  {
    id: "exp-postgresql",
    name: "PostgreSQL",
    short: "PG",
    type: "framework",
    icon: localIcon("postgresql"),
    desc: "Primary relational data store with row-level security and JSON/array types.",
  },
  {
    id: "exp-playwright",
    name: "Playwright",
    short: "PW",
    type: "framework",
    icon: localIcon("playwright"),
    desc: "Automated end-to-end browser verification and layout shift audits.",
  },
  {
    id: "exp-vitest",
    name: "Vitest",
    short: "VIT",
    type: "framework",
    icon: localIcon("vitest"),
    desc: "Fast unit and domain test suites for web and sync engines.",
  },

  // Software & Platforms
  {
    id: "exp-gsc",
    name: "Google Search Console",
    short: "GSC",
    type: "software",
    icon: localIcon("google-search-console"),
    desc: "Search indexing diagnostics, sitemap coverage, and Core Web Vitals tracking.",
  },
  {
    id: "exp-play-console",
    name: "Google Play Console",
    short: "GPC",
    type: "software",
    icon: localIcon("google-play-console-icon"),
    desc: "Release tracks, closed testing rollouts, and crash vitals for HEWN Android.",
  },
  {
    id: "exp-cloudflare",
    name: "Cloudflare Pages",
    short: "CF",
    type: "software",
    icon: localIcon("cloudflarepages"),
    desc: "Global static edge hosting and zero-cold-start deployments.",
  },
  {
    id: "exp-vercel",
    name: "Vercel",
    short: "VRC",
    type: "software",
    icon: localIcon("vercel-icon"),
    desc: "Production edge deployments and preview environments for React & Next apps.",
  },
  {
    id: "exp-sentry",
    name: "Sentry",
    short: "SNT",
    type: "software",
    icon: localIcon("sentry-icon"),
    desc: "Crash diagnostics and stack-trace telemetry across native and web clients.",
  },
  {
    id: "exp-posthog",
    name: "PostHog",
    short: "PHG",
    type: "software",
    icon: localIcon("posthog-icon"),
    desc: "Privacy-conscious product analytics and session event tracking.",
  },
  {
    id: "exp-blender",
    name: "Blender",
    short: "BLD",
    type: "software",
    icon: localIcon("blender"),
    desc: "3D space scenes, hard-surface modeling, and procedural shader renders.",
  },
  {
    id: "exp-figma",
    name: "Figma",
    short: "FIG",
    type: "software",
    icon: localIcon("figma"),
    desc: "Interface architecture, typographic scales, and high-contrast design mockups.",
  },
  {
    id: "exp-vscode",
    name: "VS Code",
    short: "VSC",
    type: "software",
    icon: localIcon("visual-studio-code"),
    desc: "Primary code editor for full-stack TypeScript, Python, and shader work.",
  },
  {
    id: "exp-jupyter",
    name: "Jupyter Notebooks",
    short: "JUP",
    type: "software",
    icon: localIcon("jupyter"),
    desc: "Interactive ML prototyping, model evaluation, and visual telemetry.",
  },
  {
    id: "exp-android-studio",
    name: "Android Studio",
    short: "AS",
    type: "software",
    icon: localIcon("androidstudio"),
    desc: "Native Android/Wear OS profiling, APK inspection, and emulator debugging.",
  },
  {
    id: "exp-git",
    name: "Git",
    short: "GIT",
    type: "software",
    icon: localIcon("git-icon"),
    desc: "Distributed version control, worktree workflows, and CI automation.",
  },
];

const brandIcons = new Map(EXPANDED_TECH_STACK.map((tech) => [tech.name.toLowerCase(), tech.icon]));

export function mergeTechStack(remoteItems = []) {
  const seen = new Set();
  const merged = [];

  for (const item of Array.isArray(remoteItems) ? remoteItems : []) {
    const key = String(item?.name || "").trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    const fallbackIcon = brandIcons.get(key);
    merged.push({ ...item, icon: item.icon?.trim() || fallbackIcon, fallbackIcon });
  }

  for (const fallback of EXPANDED_TECH_STACK) {
    const key = fallback.name.trim().toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(fallback);
  }

  return merged;
}
