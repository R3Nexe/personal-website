import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import CategoryFilter from "./CategoryFilter";
import { publicUrl } from "../lib/assets";
import { mergeTechStack } from "../data/expandedTechStack";

const logStackError = (context, error, additionalInfo = {}) => {
  console.error(`👤 ABOUT ERROR [${context}]:`, {
    timestamp: new Date().toISOString(),
    context,
    error: error.message || error,
    stack: error.stack,
    ...additionalInfo,
  });
};

const CATEGORY_TYPES = {
  Languages: ["language"],
  Libraries: ["library"],
  Frameworks: ["framework"],
  Software: ["software"],
};
const CATEGORIES = ["All", ...Object.keys(CATEGORY_TYPES)];
const TYPE_LABELS = {
  language: "Languages",
  library: "Libraries",
  framework: "Frameworks",
  software: "Software",
};
const TYPE_ORDER = Object.keys(TYPE_LABELS);

const VIEWBOX = 640;
const CENTER = VIEWBOX / 2;
const R_MAX = 282;
const HORIZON_RADIUS = 38;
const PHOTON_RADIUS = 46;

const ARMS = 4;
const TURNS = 0.42;
const ARM_BAND_WIDTH = [30, 3];
const INFALL_SECONDS = 31;
const FIELD_HOVER_SPEED = 0.14;
const SPEED_RESPONSE = 6;
const FADE_IN_SPAN = 0.08;
const DIMMED_OPACITY = 0.15;
const STATIC_U_RANGE = [0.03, 0.84];
const NODE_SCALE_RANGE = [0.78, 1];
const STATIC_MIN_SCALE = 0.5;

const armOffsetOf = (arm) => (arm / ARMS) * Math.PI * 2 - Math.PI / 2;

const spiralPoint = (u, arm) => {
  const r = R_MAX * Math.pow(1 - u, 0.85);
  const theta = armOffsetOf(arm) + TURNS * (u + 1.45 * Math.pow(u, 2.25)) * Math.PI * 2;
  return { r, theta, x: r * Math.cos(theta), y: r * Math.sin(theta) };
};

const infallScale = (u) => Math.max(0, 1 - Math.pow(u, 1.85));

const smoothstep = (edge0, edge1, value) => {
  const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const toSvgPoint = ({ x, y }) => `${(CENTER + x).toFixed(2)} ${(CENTER + y).toFixed(2)}`;

const buildArm = (arm) => {
  const steps = 180;
  const spine = Array.from({ length: steps + 1 }, (_, step) => spiralPoint((step / steps) * 0.995, arm));
  const edges = spine.map((point, step) => {
    const ahead = spine[Math.min(step + 1, steps)];
    const behind = spine[Math.max(step - 1, 0)];
    const tx = ahead.x - behind.x;
    const ty = ahead.y - behind.y;
    const length = Math.hypot(tx, ty) || 1;
    const half = (ARM_BAND_WIDTH[0] + (ARM_BAND_WIDTH[1] - ARM_BAND_WIDTH[0]) * (step / steps)) / 2;
    const nx = (-ty / length) * half;
    const ny = (tx / length) * half;
    return [
      { x: point.x + nx, y: point.y + ny },
      { x: point.x - nx, y: point.y - ny },
    ];
  });
  return {
    spine: `M${spine.map(toSvgPoint).join(" L")}`,
    band: `M${[...edges.map(([outer]) => outer), ...edges.map(([, inner]) => inner).reverse()]
      .map(toSvgPoint)
      .join(" L")} Z`,
  };
};

const SPIRAL_ARMS = Array.from({ length: ARMS }, (_, arm) => buildArm(arm));

const matchesCategory = (item, category) =>
  category === "All" || (CATEGORY_TYPES[category] ?? []).includes(item.type);

const placeNodes = (items) =>
  [...items]
    .sort((a, b) => String(a.name).localeCompare(String(b.name)))
    .map((item, index, sorted) => ({
      item,
      arm: index % ARMS,
      u0: index / sorted.length,
    }));

const resolveIconSrc = (path) => {
  if (!path || typeof path !== "string") return null;
  if (/^https?:\/\//i.test(path) || path.startsWith("/")) return path;
  return publicUrl(path);
};

const monogramOf = (name = "") => {
  const words = name.trim().split(/[\s.\-_/]+/).filter(Boolean);
  if (words.length > 1) return (words[0][0] + words[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase() || "?";
};

const TechGlyph = ({ tech, className }) => {
  const [failedSrc, setFailedSrc] = useState(null);
  const primary = resolveIconSrc(tech.icon);
  const src = primary === failedSrc ? tech.fallbackIcon : primary;

  if (!src || failedSrc === src || failedSrc === "both") {
    return (
      <span
        className="flex size-full items-center justify-center font-mono text-[10px] font-medium tracking-wider text-[#EAEAEA]/80"
        aria-hidden="true"
      >
        {tech.short || monogramOf(tech.name)}
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      className={className}
      loading="lazy"
      draggable="false"
      onError={() => {
        logStackError("TECH_ICON_LOAD_ERROR", new Error(`Failed to load icon for ${tech.name}`), {
          severity: "MEDIUM",
          impact: "Tech node falls back to its short badge",
          techName: tech.name,
          iconPath: tech.icon,
          solution: "Check if icon file exists in Supabase storage and verify path",
        });
        setFailedSrc(src === primary ? src : "both");
      }}
    />
  );
};

const VortexField = ({ nodes, category, lockedId, onLock }) => {
  const reduceMotion = useReducedMotion();
  const glowId = useId();
  const fieldRef = useRef(null);
  const lineRef = useRef(null);
  const nodeRefs = useRef(new Map());
  const inView = useInView(fieldRef);
  const sim = useRef({ time: 0, speed: 1, scale: 1, fieldHovered: false, heldId: null });
  const live = useRef({ nodes, category, lockedId, reduceMotion });
  live.current = { nodes, category, lockedId, reduceMotion };

  const paint = useRef(null);
  paint.current = () => {
    const { nodes: current, category: activeCategory, lockedId: activeLock, reduceMotion: frozen } = live.current;
    const { time, scale } = sim.current;
    const nodeScale = Math.min(NODE_SCALE_RANGE[1], Math.max(NODE_SCALE_RANGE[0], scale / 0.85));
    let lockedPoint = null;

    for (const node of current) {
      const el = nodeRefs.current.get(node.item.id);
      if (!el) continue;

      const u = frozen
        ? STATIC_U_RANGE[0] + node.u0 * (STATIC_U_RANGE[1] - STATIC_U_RANGE[0])
        : (node.u0 + time / INFALL_SECONDS) % 1;
      const { x, y } = spiralPoint(u, node.arm);
      const size = frozen ? Math.max(STATIC_MIN_SCALE, infallScale(u)) : infallScale(u);
      const drawnSize = size * nodeScale;
      const active = matchesCategory(node.item, activeCategory);
      const visibility = frozen ? 1 : smoothstep(0, FADE_IN_SPAN, u);
      const opacity = visibility * (active ? 1 : DIMMED_OPACITY);
      const interactive = active && size > 0.3 && visibility > 0.5;

      el.style.transform = `translate3d(${(x * scale).toFixed(2)}px, ${(y * scale).toFixed(2)}px, 0) scale(${drawnSize.toFixed(4)})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.pointerEvents = interactive ? "auto" : "none";
      el.style.zIndex = node.item.id === activeLock ? "20" : String(Math.round(size * 10));

      if (node.item.id === activeLock && active) {
        lockedPoint = { x, y, opacity: visibility * Math.min(1, size * 2) };
      }
    }

    const line = lineRef.current;
    if (!line) return;
    if (!lockedPoint) {
      line.style.opacity = "0";
      return;
    }
    const distance = Math.hypot(lockedPoint.x, lockedPoint.y) || 1;
    line.setAttribute("x1", (CENTER + (lockedPoint.x / distance) * PHOTON_RADIUS).toFixed(2));
    line.setAttribute("y1", (CENTER + (lockedPoint.y / distance) * PHOTON_RADIUS).toFixed(2));
    line.setAttribute("x2", (CENTER + lockedPoint.x).toFixed(2));
    line.setAttribute("y2", (CENTER + lockedPoint.y).toFixed(2));
    line.style.opacity = (0.9 * lockedPoint.opacity).toFixed(3);
  };

  useLayoutEffect(() => {
    const field = fieldRef.current;
    if (!field) return undefined;
    const measure = () => {
      sim.current.scale = field.clientWidth / VIEWBOX || 1;
      paint.current();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(field);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    paint.current();
  }, [nodes, category, lockedId, reduceMotion]);

  useEffect(() => {
    if (reduceMotion || !inView) return undefined;
    let frame = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const state = sim.current;
      const target = state.heldId ? 0 : state.fieldHovered ? FIELD_HOVER_SPEED : 1;
      state.speed += (target - state.speed) * (1 - Math.exp(-dt * SPEED_RESPONSE));
      if (state.heldId && state.speed < 0.002) state.speed = 0;
      state.time += dt * state.speed;
      paint.current();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reduceMotion, inView]);

  const hold = (id) => {
    sim.current.heldId = id;
    onLock(id);
  };
  const release = (id) => {
    if (sim.current.heldId === id) sim.current.heldId = null;
  };

  return (
    <div
      ref={fieldRef}
      className="relative mx-auto aspect-square w-full max-w-[600px]"
      onPointerEnter={() => {
        sim.current.fieldHovered = true;
      }}
      onPointerLeave={() => {
        sim.current.fieldHovered = false;
        sim.current.heldId = null;
      }}
    >
      <svg className="absolute inset-0 size-full" viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} fill="none" aria-hidden="true">
        <defs>
          <filter id={glowId} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="6" />
          </filter>
        </defs>
        <circle cx={CENTER} cy={CENTER} r={R_MAX} stroke="rgba(154,112,245,0.08)" strokeWidth="1" strokeDasharray="2 7" />
        {SPIRAL_ARMS.map(({ band, spine }, arm) => (
          <g key={arm}>
            <path d={band} fill="rgba(154,112,245,0.07)" />
            <path d={spine} stroke="rgba(154,112,245,0.38)" strokeWidth="1.25" strokeLinecap="round" />
          </g>
        ))}
        <line x1={CENTER} y1={CENTER - R_MAX - 14} x2={CENTER} y2={CENTER - R_MAX - 4} stroke="rgba(154,112,245,0.3)" />
        <line x1={CENTER + R_MAX + 4} y1={CENTER} x2={CENTER + R_MAX + 14} y2={CENTER} stroke="rgba(154,112,245,0.3)" />
        <line
          ref={lineRef}
          x1={CENTER}
          y1={CENTER}
          x2={CENTER}
          y2={CENTER}
          stroke="#9A70F5"
          strokeWidth="1"
          style={{ opacity: 0 }}
        />
        <circle cx={CENTER} cy={CENTER} r={PHOTON_RADIUS} stroke="#9A70F5" strokeWidth="6" opacity="0.45" filter={`url(#${glowId})`} />
        <circle cx={CENTER} cy={CENTER} r={PHOTON_RADIUS} stroke="#9A70F5" strokeWidth="1.5" />
        <circle cx={CENTER} cy={CENTER} r={HORIZON_RADIUS} fill="#000000" data-black-hole-core="true" />
        <text
          x={CENTER}
          y={CENTER + 3}
          textAnchor="middle"
          className="font-mono"
          fontSize="9"
          letterSpacing="2"
          fill="rgba(234,234,234,0.35)"
        >
          r = 0
        </text>
      </svg>

      {nodes.map(({ item }) => {
        const active = matchesCategory(item, category);
        const isLocked = item.id === lockedId && active;
        return (
          <button
            key={item.id}
            ref={(el) => {
              if (el) nodeRefs.current.set(item.id, el);
              else nodeRefs.current.delete(item.id);
            }}
            type="button"
            tabIndex={active ? 0 : -1}
            aria-hidden={!active}
            aria-pressed={isLocked}
            aria-label={`${item.name}, ${TYPE_LABELS[item.type] ?? item.type}`}
            onPointerEnter={() => hold(item.id)}
            onPointerLeave={() => release(item.id)}
            onFocus={() => hold(item.id)}
            onBlur={() => release(item.id)}
            onClick={() => onLock(item.id)}
            className="cursor-target group absolute left-1/2 top-1/2 -ml-[18px] -mt-[18px] size-9 rounded-full"
            style={{ opacity: 0, pointerEvents: "none" }}
          >
            <span
              className={`flex size-full items-center justify-center rounded-full border bg-black p-2 transition-[border-color,box-shadow] duration-300 ease-out group-focus-visible:border-bright-purple ${
                isLocked
                  ? "border-bright-purple shadow-[0_0_0_4px_#000,0_0_0_5px_rgba(154,112,245,0.45),0_0_20px_rgba(154,112,245,0.4)]"
                  : "border-white/15 group-hover:border-bright-purple/60"
              }`}
            >
              <TechGlyph tech={item} className="size-full object-contain" />
            </span>
            <span
              className={`pointer-events-none absolute left-1/2 top-full mt-1.5 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] leading-none tracking-[0.04em] ${
                isLocked ? "text-[#EAEAEA]" : "text-[#EAEAEA]/65"
              }`}
              aria-hidden="true"
            >
              {item.name}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const TelemetryReadout = ({ node }) => {
  const item = node?.item;
  return (
    <aside
      className="relative flex min-h-[260px] flex-col gap-5 border-t border-white/10 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8"
      aria-live="polite"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bright-purple/80">Node telemetry</p>
      {item ? (
        <>
          <h3 className="font-head text-2xl text-[#EAEAEA] break-words">{item.name}</h3>
          <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em]">
            <dt className="text-[#EAEAEA]/40">Class</dt>
            <dd className="text-[#EAEAEA]/85">{TYPE_LABELS[item.type] ?? item.type}</dd>
            <dt className="text-[#EAEAEA]/40">Arm</dt>
            <dd className="text-[#EAEAEA]/85 tabular-nums">
              {String(node.arm + 1).padStart(2, "0")} / {String(ARMS).padStart(2, "0")}
            </dd>
          </dl>
          <p className="border-t border-white/10 pt-4 font-body text-sm leading-relaxed text-[#EAEAEA]/70">
            {item.desc || item.description || "No description logged for this node."}
          </p>
        </>
      ) : (
        <p className="font-body text-sm leading-relaxed text-[#EAEAEA]/55">
          Hover the field to slow the infall. Hover, focus or select a node to lock onto its telemetry.
        </p>
      )}
    </aside>
  );
};

const SpecificationIndex = ({ items, category }) => {
  const groups = TYPE_ORDER.map((type) => ({
    type,
    members: items.filter((item) => item.type === type),
  })).filter((group) => group.members.length > 0);

  return (
    <div className="flex flex-col gap-10">
      {groups.map(({ type, members }) => {
        const groupActive = members.some((tech) => matchesCategory(tech, category));
        return (
          <section key={type} aria-label={TYPE_LABELS[type]}>
            <h3
              className={`mb-3 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.24em] text-bright-purple/85 transition-opacity duration-300 ease-out ${
                groupActive ? "opacity-100" : "opacity-30"
              }`}
            >
              <span>{TYPE_LABELS[type]}</span>
              <span className="text-[#EAEAEA]/35 tabular-nums">{String(members.length).padStart(2, "0")}</span>
            </h3>
            <ul>
              {members.map((tech) => {
                const active = matchesCategory(tech, category);
                return (
                  <li
                    key={tech.id}
                    aria-hidden={!active}
                    className={`manifest-row grid grid-cols-[2.25rem_minmax(0,1fr)] items-start gap-x-4 gap-y-1 border-t border-white/10 py-3.5 transition-opacity duration-300 ease-out sm:grid-cols-[2.25rem_11rem_minmax(0,1fr)] hover:bg-white/[0.02] ${
                      active ? "opacity-100" : "opacity-25"
                    }`}
                  >
                    <span className="row-span-2 flex size-9 items-center justify-center rounded-full border border-white/10 bg-black p-1.5 sm:row-span-1">
                      <TechGlyph tech={tech} className="size-full object-contain" />
                    </span>
                    <span className="font-sub-head text-base font-medium text-[#EAEAEA] sm:pt-1.5">{tech.name}</span>
                    <span className="font-body text-sm leading-relaxed text-[#EAEAEA]/60 sm:pt-1.5">
                      {tech.desc || tech.description}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
};

const VIEW_MODES = [
  { id: "spiral", label: "Spiral" },
  { id: "index", label: "Index" },
];

const ViewModeToggle = ({ value, onChange }) => (
  <div
    role="group"
    aria-label="View mode"
    className="hidden md:inline-flex items-center rounded-full border border-white/15 bg-black/70 p-1 backdrop-blur-2xl"
  >
    {VIEW_MODES.map((mode) => (
      <button
        key={mode.id}
        type="button"
        aria-pressed={value === mode.id}
        onClick={() => onChange(mode.id)}
        className={`cursor-target rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] active:scale-[0.97] transition-[color,background-color,transform] duration-200 ease-out ${
          value === mode.id ? "bg-white/10 text-[#EAEAEA]" : "text-[#EAEAEA]/50 hover:text-[#EAEAEA]"
        }`}
      >
        {mode.label}
      </button>
    ))}
  </div>
);

const fieldStatusOf = (isLoading, error) => {
  if (isLoading) return "Syncing remote telemetry";
  if (error) return "Remote telemetry offline · local manifest";
  return "Telemetry live";
};

export default function OrbitalStack({ items = [], isLoading = false, error = null }) {
  const [category, setCategory] = useState("All");
  const [viewMode, setViewMode] = useState("spiral");
  const [lockedId, setLockedId] = useState(null);

  const mergedItems = useMemo(() => mergeTechStack(items), [items]);
  const nodes = useMemo(() => placeNodes(mergedItems), [mergedItems]);
  const counts = useMemo(
    () =>
      Object.fromEntries(
        CATEGORIES.map((cat) => [cat, mergedItems.filter((item) => matchesCategory(item, cat)).length]),
      ),
    [mergedItems],
  );
  const lockedNode =
    nodes.find((node) => node.item.id === lockedId && matchesCategory(node.item, category)) ?? null;

  return (
    <section aria-labelledby="orbital-stack-title" className="flex flex-col gap-10">
      <header className="grid grid-cols-1 gap-6 border-t border-white/10 pt-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-bright-purple/85">
            02 // GRAVITATIONAL STACK
          </p>
          <h2 id="orbital-stack-title" className="text-3xl text-[#EAEAEA] sm:text-4xl">
            Tools in <span className="text-bright-purple">infall.</span>
          </h2>
        </div>
        <p className="max-w-xl font-body text-base leading-relaxed text-[#EAEAEA]/65 lg:col-span-7 lg:self-end">
          Every language, library, framework and tool I work with, drawn down four spiral arms toward the event
          horizon. Hover the field to slow the infall, or lock onto a node to read its telemetry.
        </p>
      </header>

      <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between">
        <CategoryFilter
          categories={CATEGORIES}
          activeCategory={category}
          onSelect={setCategory}
          counts={counts}
          layoutId="orbital-stack-pill"
          className="md:w-auto md:items-start"
        />
        <ViewModeToggle value={viewMode} onChange={setViewMode} />
      </div>

      {viewMode === "spiral" && (
        <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,1fr)_19rem] items-center gap-10">
          <div>
            <VortexField nodes={nodes} category={category} lockedId={lockedId} onLock={setLockedId} />
            <p className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#EAEAEA]/40 tabular-nums">
              <span>{String(ARMS).padStart(2, "0")} arms</span>
              <span>{String(nodes.length).padStart(2, "0")} nodes</span>
              <span>~{INFALL_SECONDS} s infall</span>
              <span>{fieldStatusOf(isLoading, error)}</span>
            </p>
          </div>
          <TelemetryReadout node={lockedNode} />
        </div>
      )}
      <div className={viewMode === "spiral" ? "md:hidden" : undefined}>
        <SpecificationIndex items={mergedItems} category={category} />
      </div>
    </section>
  );
}
