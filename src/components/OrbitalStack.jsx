import { useMemo, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import CategoryFilter from "./CategoryFilter";
import { publicUrl } from "../lib/assets";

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

const VIEWBOX = 600;
const CENTER = VIEWBOX / 2;
const CORE_RADIUS = 46;
const PHOTON_RADIUS = 54;

const ORBITS = [
  { id: "inner", label: "Inner", types: ["language"], radius: 118, degPerSecond: 3.2, offset: -90 },
  { id: "mid", label: "Mid", types: ["library", "framework"], radius: 192, degPerSecond: -2, offset: -64 },
  { id: "outer", label: "Outer", types: ["software"], radius: 266, degPerSecond: 1.3, offset: -78 },
];

const orbitOf = (type) => ORBITS.find((orbit) => orbit.types.includes(type));

const matchesCategory = (item, category) =>
  category === "All" || CATEGORY_TYPES[category].includes(item.type);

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
  const src = resolveIconSrc(tech.icon);
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <span
        className="flex size-full items-center justify-center font-mono text-[10px] font-medium tracking-wider text-[#EAEAEA]/75"
        aria-hidden="true"
      >
        {monogramOf(tech.name)}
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
          impact: "Tech node falls back to a monogram",
          techName: tech.name,
          iconPath: tech.icon,
          solution: "Check if icon file exists in Supabase storage and verify path",
        });
        setFailedSrc(src);
      }}
    />
  );
};

const placeNodes = (items) =>
  ORBITS.flatMap((orbit) => {
    const members = items.filter((item) => orbit.types.includes(item.type));
    return members.map((item, index) => {
      const angle = ((orbit.offset + (index * 360) / members.length) * Math.PI) / 180;
      return {
        item,
        orbitId: orbit.id,
        cos: Math.cos(angle),
        sin: Math.sin(angle),
        x: CENTER + orbit.radius * Math.cos(angle),
        y: CENTER + orbit.radius * Math.sin(angle),
      };
    });
  });

const toPercent = (value) => `${(value / VIEWBOX) * 100}%`;

const OrbitLayer = ({ orbit, phase, nodes, category, lockedId, onLock, reduceMotion }) => {
  const rotate = useTransform(phase, (seconds) => seconds * orbit.degPerSecond);
  const counterRotate = useTransform(rotate, (deg) => -deg);
  const locked = nodes.find((node) => node.item.id === lockedId);

  return (
    <motion.div className="pointer-events-none absolute inset-0" style={{ rotate }}>
      {locked && matchesCategory(locked.item, category) && (
        <svg className="absolute inset-0 size-full" viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} aria-hidden="true">
          <motion.line
            key={locked.item.id}
            x1={CENTER + PHOTON_RADIUS * locked.cos}
            y1={CENTER + PHOTON_RADIUS * locked.sin}
            x2={locked.x}
            y2={locked.y}
            stroke="#9A70F5"
            strokeWidth="1"
            initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.9 }}
            transition={{ duration: 0.45, ease: [0.23, 1, 0.32, 1] }}
          />
        </svg>
      )}

      {nodes.map(({ item, x, y }) => {
        const active = matchesCategory(item, category);
        const isLocked = item.id === lockedId && active;
        return (
          <button
            key={item.id}
            type="button"
            disabled={!active}
            aria-pressed={isLocked}
            aria-label={`${item.name}, ${TYPE_LABELS[item.type] ?? item.type}`}
            onPointerEnter={() => onLock(item.id)}
            onFocus={() => onLock(item.id)}
            onClick={() => onLock(item.id)}
            className={`cursor-target pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 size-11 rounded-full border bg-black transition-[opacity,border-color,box-shadow] duration-300 ease-out focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-bright-purple disabled:pointer-events-none ${
              isLocked
                ? "border-bright-purple shadow-[0_0_0_5px_#000,0_0_0_6px_rgba(154,112,245,0.45),0_0_22px_rgba(154,112,245,0.4)]"
                : "border-white/15 hover:border-bright-purple/60"
            } ${active ? "opacity-100" : "opacity-20"}`}
            style={{ left: toPercent(x), top: toPercent(y) }}
          >
            <motion.span className="flex size-full items-center justify-center p-2.5" style={{ rotate: counterRotate }}>
              <TechGlyph tech={item} className="size-full object-contain" />
            </motion.span>
          </button>
        );
      })}
    </motion.div>
  );
};

const OrbitalField = ({ items, category, lockedId, onLock }) => {
  const reduceMotion = useReducedMotion();
  const fieldRef = useRef(null);
  const inView = useInView(fieldRef);
  const phase = useMotionValue(0);
  const [holding, setHolding] = useState(false);
  const nodes = useMemo(() => placeNodes(items), [items]);

  useAnimationFrame((_, delta) => {
    if (reduceMotion || holding || !inView) return;
    phase.set(phase.get() + delta / 1000);
  });

  return (
    <div
      ref={fieldRef}
      className="relative mx-auto aspect-square w-full max-w-[560px]"
      onPointerEnter={() => setHolding(true)}
      onPointerLeave={() => setHolding(false)}
      onFocus={() => setHolding(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHolding(false);
      }}
    >
      <svg className="absolute inset-0 size-full" viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} fill="none" aria-hidden="true">
        {ORBITS.map((orbit, index) => (
          <circle
            key={orbit.id}
            cx={CENTER}
            cy={CENTER}
            r={orbit.radius}
            stroke="rgba(154,112,245,0.16)"
            strokeWidth="1"
            strokeDasharray={index === ORBITS.length - 1 ? "2 6" : undefined}
          />
        ))}
        <line x1={CENTER} y1={CENTER - 292} x2={CENTER} y2={CENTER - 280} stroke="rgba(154,112,245,0.3)" />
        <line x1={CENTER + 280} y1={CENTER} x2={CENTER + 292} y2={CENTER} stroke="rgba(154,112,245,0.3)" />
        <circle cx={CENTER} cy={CENTER} r={PHOTON_RADIUS + 10} stroke="rgba(154,112,245,0.12)" strokeWidth="8" />
        <circle cx={CENTER} cy={CENTER} r={PHOTON_RADIUS} stroke="#9A70F5" strokeWidth="1.5" />
        <circle cx={CENTER} cy={CENTER} r={CORE_RADIUS} fill="#000000" />
        <text
          x={CENTER}
          y={CENTER + 4}
          textAnchor="middle"
          className="font-mono"
          fontSize="9"
          letterSpacing="2"
          fill="rgba(234,234,234,0.35)"
        >
          r = 0
        </text>
      </svg>

      {ORBITS.map((orbit) => (
        <OrbitLayer
          key={orbit.id}
          orbit={orbit}
          phase={phase}
          nodes={nodes.filter((node) => node.orbitId === orbit.id)}
          category={category}
          lockedId={lockedId}
          onLock={onLock}
          reduceMotion={reduceMotion}
        />
      ))}
    </div>
  );
};

const TelemetryReadout = ({ item }) => (
  <aside
    className="relative flex flex-col gap-5 border-t border-white/10 pt-6 md:border-t-0 md:border-l md:pt-0 md:pl-8"
    aria-live="polite"
  >
    <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-bright-purple/80">Node telemetry</p>
    {item ? (
      <>
        <h3 className="font-head text-2xl text-[#EAEAEA] break-words">{item.name}</h3>
        <dl className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em]">
          <dt className="text-[#EAEAEA]/40">Class</dt>
          <dd className="text-[#EAEAEA]/85">{TYPE_LABELS[item.type] ?? item.type}</dd>
          <dt className="text-[#EAEAEA]/40">Orbit</dt>
          <dd className="text-[#EAEAEA]/85">{orbitOf(item.type)?.label ?? "Unassigned"}</dd>
        </dl>
        <p className="border-t border-white/10 pt-4 font-body text-sm leading-relaxed text-[#EAEAEA]/70">
          {item.desc || item.description || "No description logged for this node."}
        </p>
      </>
    ) : (
      <p className="font-body text-sm leading-relaxed text-[#EAEAEA]/55">
        Hover, focus or select a node to lock onto its telemetry.
      </p>
    )}
  </aside>
);

const SpecificationIndex = ({ items }) => {
  const groups = TYPE_ORDER.map((type) => ({
    type,
    members: items.filter((item) => item.type === type),
  })).filter((group) => group.members.length > 0);

  return (
    <div className="flex flex-col gap-10">
      {groups.map(({ type, members }) => (
        <section key={type} aria-label={TYPE_LABELS[type]}>
          <h3 className="mb-3 flex items-baseline justify-between font-mono text-[11px] uppercase tracking-[0.24em] text-bright-purple/85">
            <span>{TYPE_LABELS[type]}</span>
            <span className="text-[#EAEAEA]/35 tabular-nums">{String(members.length).padStart(2, "0")}</span>
          </h3>
          <ul>
            {members.map((tech) => (
              <li
                key={tech.id}
                className="manifest-row grid grid-cols-[2.25rem_minmax(0,1fr)] items-start gap-x-4 gap-y-1 border-t border-white/10 py-3.5 sm:grid-cols-[2.25rem_11rem_minmax(0,1fr)] hover:bg-white/[0.02]"
              >
                <span className="row-span-2 flex size-9 items-center justify-center rounded-full border border-white/10 bg-black p-1.5 sm:row-span-1">
                  <TechGlyph tech={tech} className="size-full object-contain" />
                </span>
                <span className="font-sub-head text-base font-medium text-[#EAEAEA] sm:pt-1.5">{tech.name}</span>
                <span className="font-body text-sm leading-relaxed text-[#EAEAEA]/60 sm:pt-1.5">
                  {tech.desc || tech.description}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};

const VIEW_MODES = [
  { id: "orbital", label: "Orbital" },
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

const StackStatus = ({ children }) => (
  <p className="border-t border-white/10 py-16 text-center font-mono text-xs uppercase tracking-[0.24em] text-[#EAEAEA]/50">
    {children}
  </p>
);

export default function OrbitalStack({ items = [], isLoading = false, error = null }) {
  const [category, setCategory] = useState("All");
  const [viewMode, setViewMode] = useState("orbital");
  const [lockedId, setLockedId] = useState(null);

  const counts = useMemo(
    () => Object.fromEntries(CATEGORIES.map((cat) => [cat, items.filter((item) => matchesCategory(item, cat)).length])),
    [items],
  );
  const visibleItems = useMemo(() => items.filter((item) => matchesCategory(item, category)), [items, category]);
  const lockedItem = visibleItems.find((item) => item.id === lockedId) ?? null;

  const renderBody = () => {
    if (isLoading) return <StackStatus>Acquiring stack telemetry…</StackStatus>;
    if (error) return <StackStatus>Stack telemetry unavailable. Try again shortly.</StackStatus>;
    if (visibleItems.length === 0) return <StackStatus>No nodes on this orbit.</StackStatus>;
    if (viewMode === "index") return <SpecificationIndex items={visibleItems} />;
    return (
      <>
        <div className="hidden md:grid md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,1fr)_19rem] items-center gap-10">
          <div>
            <OrbitalField items={items} category={category} lockedId={lockedId} onLock={setLockedId} />
            <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#EAEAEA]/40">
              {ORBITS.map((orbit) => (
                <li key={orbit.id}>
                  {orbit.label} · {orbit.types.map((type) => TYPE_LABELS[type]).join(" / ")}
                </li>
              ))}
            </ul>
          </div>
          <TelemetryReadout item={lockedItem} />
        </div>
        <div className="md:hidden">
          <SpecificationIndex items={visibleItems} />
        </div>
      </>
    );
  };

  return (
    <section aria-labelledby="orbital-stack-title" className="flex flex-col gap-10">
      <header className="grid grid-cols-1 gap-6 border-t border-white/10 pt-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="mb-4 font-mono text-[10px] uppercase tracking-[0.3em] text-bright-purple/85">
            02 // GRAVITATIONAL STACK
          </p>
          <h2 id="orbital-stack-title" className="text-3xl text-[#EAEAEA] sm:text-4xl">
            Tools in <span className="text-bright-purple">orbit.</span>
          </h2>
        </div>
        <p className="max-w-xl font-body text-base leading-relaxed text-[#EAEAEA]/65 lg:col-span-7 lg:self-end">
          Languages hold the tightest orbit, libraries and frameworks sit mid-field, and software drifts on the
          outer ring.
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

      {renderBody()}
    </section>
  );
}
