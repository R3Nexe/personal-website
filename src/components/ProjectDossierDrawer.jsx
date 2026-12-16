import { useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";

import { publicUrl } from "../lib/assets";

const DRAWER_EASE = [0.32, 0.72, 0, 1];
const DIRECT_URL = /^(https?:\/\/|\/)/;
const VIDEO_URL = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;
const LIVE_STATUS = /live|active|deployed|online|production/i;
const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

const VIEW_WIDTH = 400;
const VIEW_HEIGHT = 300;
const CENTER_X = VIEW_WIDTH / 2;
const CENTER_Y = VIEW_HEIGHT / 2;

const hashText = (text) => {
  let hash = 1779033703 ^ text.length;
  for (let i = 0; i < text.length; i += 1) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 3432918353);
    hash = (hash << 13) | (hash >>> 19);
  }
  return hash >>> 0;
};

const createRandom = (seed) => {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const buildSignature = (title) => {
  const random = createRandom(hashText(title));
  const rings = Array.from({ length: 3 + Math.floor(random() * 3) }, (_, i) => {
    const rx = 42 + i * 30 + random() * 12;
    const angle = random() * Math.PI * 2;
    const ry = rx * (0.32 + random() * 0.38);
    return {
      rx,
      ry,
      tilt: random() * 160 - 80,
      planetX: rx * Math.cos(angle),
      planetY: ry * Math.sin(angle),
      planetRadius: 2.2 + random() * 2.6,
      period: 40 + random() * 50,
      direction: random() > 0.5 ? 1 : -1,
    };
  });
  const stars = Array.from({ length: 9 + Math.floor(random() * 5) }, () => ({
    x: 16 + random() * (VIEW_WIDTH - 32),
    y: 16 + random() * (VIEW_HEIGHT - 32),
    radius: 0.8 + random() * 1.4,
    accent: random() > 0.75,
  }));
  const links = stars.slice(1).map((star, i) => {
    const nearest = stars
      .slice(0, i + 1)
      .reduce((best, candidate) =>
        distance(candidate, star) < distance(best, star) ? candidate : best,
      );
    return [nearest, star];
  });
  return { rings, stars, links, coreRadius: 7 + random() * 7 };
};

const resolveImage = (path) => {
  if (typeof path !== "string" || !path.trim()) return null;
  return DIRECT_URL.test(path) ? path : publicUrl(path);
};

const splitMetrics = (metrics) => {
  if (Array.isArray(metrics)) return metrics.map(String).filter(Boolean);
  if (typeof metrics !== "string") return [];
  return metrics
    .split(/\n|\||;|•/)
    .map((line) => line.trim())
    .filter(Boolean);
};

export function ProjectCover({ project }) {
  const reduceMotion = useReducedMotion();
  const [failedSrc, setFailedSrc] = useState(null);
  const signature = useMemo(() => buildSignature(project.title ?? ""), [project.title]);
  const src = resolveImage(project.image_url);

  if (src && src !== failedSrc) {
    return VIDEO_URL.test(src) ? (
      <video
        key={src}
        src={src}
        muted
        loop
        playsInline
        autoPlay={!reduceMotion}
        preload="metadata"
        aria-label={`${project.title} preview footage`}
        onError={() => setFailedSrc(src)}
        className="size-full object-cover"
      />
    ) : (
      <img
        key={src}
        src={src}
        alt={`${project.title} cover`}
        loading="lazy"
        onError={() => setFailedSrc(src)}
        className="size-full object-cover"
      />
    );
  }

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Procedural orbital signature for ${project.title}`}
      className="size-full"
    >
      {signature.links.map(([from, to], i) => (
        <line
          key={i}
          x1={from.x}
          y1={from.y}
          x2={to.x}
          y2={to.y}
          stroke="#9A70F5"
          strokeOpacity="0.28"
          strokeWidth="0.75"
        />
      ))}
      {signature.stars.map((star, i) => (
        <circle
          key={i}
          cx={star.x}
          cy={star.y}
          r={star.radius}
          fill={star.accent ? "#9A70F5" : "#EAEAEA"}
          fillOpacity={star.accent ? 0.9 : 0.55}
        />
      ))}
      {signature.rings.map((ring, i) => (
        <g key={i} transform={`translate(${CENTER_X} ${CENTER_Y}) rotate(${ring.tilt})`}>
          <g>
            {!reduceMotion && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 0 0"
                to={`${360 * ring.direction} 0 0`}
                dur={`${ring.period}s`}
                repeatCount="indefinite"
              />
            )}
            <ellipse
              rx={ring.rx}
              ry={ring.ry}
              fill="none"
              stroke="#9A70F5"
              strokeOpacity={0.55 - i * 0.07}
              strokeWidth="1"
            />
            <circle cx={ring.planetX} cy={ring.planetY} r={ring.planetRadius} fill="#EAEAEA" />
          </g>
        </g>
      ))}
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={signature.coreRadius * 1.9}
        fill="none"
        stroke="#9A70F5"
        strokeOpacity="0.35"
        strokeDasharray="2 4"
      />
      <circle
        cx={CENTER_X}
        cy={CENTER_Y}
        r={signature.coreRadius}
        fill="#000000"
        stroke="#9A70F5"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function ProjectVisual({ project, className = "" }) {
  return (
    <div className={`relative aspect-[4/3] overflow-hidden border border-white/10 bg-black ${className}`}>
      <ProjectCover project={project} />
    </div>
  );
}

export function StatusBadge({ status }) {
  if (!status) return null;
  const isLive = LIVE_STATUS.test(status);
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${isLive ? "bg-green" : "bg-white/30"}`}
      />
      {status}
    </span>
  );
}

export function MetricsList({ metrics, limit = Infinity, fallback = null, className = "" }) {
  const lines = splitMetrics(metrics).slice(0, limit);
  if (lines.length === 0) return fallback;
  return (
    <ul className={`flex flex-col gap-1 ${className}`}>
      {lines.map((line, i) => (
        <li key={i} className="font-mono text-sm text-green">
          {line}
        </li>
      ))}
    </ul>
  );
}

export function StackChips({ items, limit = Infinity, className = "" }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const shown = items.slice(0, limit);
  const hidden = items.length - shown.length;
  const chip =
    "border border-white/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-white/70";
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`}>
      {shown.map((item) => (
        <li key={item} className={chip}>
          {item}
        </li>
      ))}
      {hidden > 0 && <li className={`${chip} text-white/45`}>+{hidden}</li>}
    </ul>
  );
}

export function ProjectLinks({ project, onInspect, inspectLabel = "Open Dossier", className = "" }) {
  const liveVariant = onInspect ? "btn-bracket--ghost" : "btn-bracket--primary";
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {onInspect && (
        <button
          type="button"
          onClick={onInspect}
          className="btn-bracket btn-bracket--primary cursor-target"
        >
          <span className="btn-bracket-corner" />
          {inspectLabel}
        </button>
      )}
      {project.live_link && (
        <a
          href={project.live_link}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn-bracket ${liveVariant} cursor-target`}
        >
          <span className="btn-bracket-corner" />
          Live Demo
        </a>
      )}
      {project.git_link && (
        <a
          href={project.git_link}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-bracket btn-bracket--ghost cursor-target"
        >
          <span className="btn-bracket-corner" />
          Github
        </a>
      )}
    </div>
  );
}

function DossierSection({ label, children }) {
  return (
    <section className="border-t border-white/10 pt-5">
      <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-bright-purple/80">
        {label}
      </h3>
      {children}
    </section>
  );
}

export default function ProjectDossierDrawer({ project, index, onClose }) {
  const reduceMotion = useReducedMotion();
  const titleId = useId();
  const panelRef = useRef(null);
  const closeButtonRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll(FOCUSABLE);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!panelRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, []);

  const categories = Array.isArray(project.categories) ? project.categories : [];
  const hiddenPose = reduceMotion ? { opacity: 0 } : { x: "100%" };
  const shownPose = reduceMotion ? { opacity: 1 } : { x: 0 };

  return (
    <div className="fixed inset-0 z-[100]">
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-black/75"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      />
      <motion.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="absolute right-0 top-0 flex h-dvh w-full flex-col overflow-y-auto border-l border-white/10 bg-black outline-none sm:w-[34rem]"
        initial={hiddenPose}
        animate={shownPose}
        exit={hiddenPose}
        transition={{ duration: 0.32, ease: DRAWER_EASE }}
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bright-purple/80">
            Mission Dossier // {String(index).padStart(2, "0")}
          </p>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close dossier"
            className="cursor-target p-1.5 text-white/60 transition-[color,transform] duration-150 ease-out hover:text-white active:scale-[0.97]"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-6 px-6 py-6">
          <header className="flex flex-col gap-3">
            <h2 id={titleId} className="font-head text-2xl leading-tight text-white">
              {project.title}
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <StatusBadge status={project.status} />
              {project.year && (
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">
                  {project.year}
                </span>
              )}
              {categories.map((category) => (
                <span
                  key={category}
                  className="font-sub-head text-[11px] font-semibold uppercase tracking-[0.14em] text-bright-purple/80"
                >
                  {category}
                </span>
              ))}
            </div>
          </header>

          <ProjectVisual project={project} />

          <p className="font-body text-sm leading-relaxed text-white/85">{project.desc}</p>

          {project.architecture && (
            <DossierSection label="Architecture Notes">
              <p className="whitespace-pre-line font-body text-sm leading-relaxed text-white/75">
                {project.architecture}
              </p>
            </DossierSection>
          )}

          {splitMetrics(project.metrics).length > 0 && (
            <DossierSection label="Verified Metrics">
              <MetricsList metrics={project.metrics} />
            </DossierSection>
          )}

          {Array.isArray(project.tech_stack) && project.tech_stack.length > 0 && (
            <DossierSection label="Tech Stack">
              <StackChips items={project.tech_stack} />
            </DossierSection>
          )}

          {(project.live_link || project.git_link) && (
            <ProjectLinks project={project} className="border-t border-white/10 pt-5" />
          )}
        </div>
      </motion.aside>
    </div>
  );
}
