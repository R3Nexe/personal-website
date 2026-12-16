import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Check, Copy, Github } from "lucide-react";

import CategoryFilter from "../components/CategoryFilter";
import PageHeader from "../components/PageHeader";
import { publicUrl } from "../lib/assets";
import { fetchTools } from "../lib/dataService";

const EASE_OUT = [0.23, 1, 0.32, 1];
const DIRECT_URL = /^(https?:\/\/|\/)/;
const COPIED_RESET_MS = 1800;
const IMAGE_PATH = /\.(png|jpe?g|webp|svg|gif|avif)$/i;

const logToolsError = (context, error, additionalInfo = {}) => {
  const timestamp = new Date().toISOString();
  console.error(`🛠️ TOOLS ERROR [${context}]:`, {
    timestamp,
    context,
    error: error.message || error,
    stack: error.stack,
    ...additionalInfo,
  });
};

const FEATURED_TOOL = {
  id: "builtin-vibe-code-hardening-skills",
  title: "Vibe-Code Hardening Skills",
  desc: "Agent skills for reviewing security, compliance, performance and architecture before you ship.",
  categories: ["AI / Agent Skills", "Security", "Open Source"],
  install: "npx skills add R3Nexe/vibe-code-checklist",
  repo_link: "https://github.com/R3Nexe/vibe-code-checklist",
};

const canonicalRepo = (link) =>
  String(link ?? "")
    .trim()
    .toLowerCase()
    .replace(/\/+$/, "")
    .replace(/\.git$/, "");

const canonicalTitle = (title) => String(title ?? "").trim().toLowerCase();

const isFeaturedDuplicate = (tool) =>
  (Boolean(tool.repo_link) && canonicalRepo(tool.repo_link) === canonicalRepo(FEATURED_TOOL.repo_link)) ||
  canonicalTitle(tool.title) === canonicalTitle(FEATURED_TOOL.title);

const SUPERSCRIPT = {
  "-": "⁻",
  0: "⁰",
  1: "¹",
  2: "²",
  3: "³",
  4: "⁴",
  5: "⁵",
  6: "⁶",
  7: "⁷",
  8: "⁸",
  9: "⁹",
};

const formatScientific = (value, digits = 3) => {
  if (value === 0) return "0";
  const [mantissa, exponent] = value.toExponential(digits - 1).split("e");
  const power = Number(exponent);
  if (power >= -2 && power <= 4) return String(Number(value.toPrecision(digits)));
  const superscript = String(power)
    .split("")
    .map((char) => SUPERSCRIPT[char])
    .join("");
  return `${mantissa} × 10${superscript}`;
};

const formatGigabytes = (value) =>
  value >= 100 ? Math.round(value).toLocaleString("en-US") : value.toFixed(1);

const PHYSICS = {
  gravitation: 6.6743e-11,
  lightSpeed: 299792458,
  reducedPlanck: 1.054571817e-34,
  boltzmann: 1.380649e-23,
  solarMassKg: 1.98847e30,
  astronomicalUnitM: 1.495978707e11,
  lightYearM: 9.4607304725808e15,
};

const describeBlackHole = (solarMasses) => {
  const { gravitation, lightSpeed, reducedPlanck, boltzmann, solarMassKg } = PHYSICS;
  const massKg = solarMasses * solarMassKg;
  const schwarzschildRadius = (2 * gravitation * massKg) / lightSpeed ** 2;
  return {
    massKg,
    schwarzschildRadius,
    photonSphere: 1.5 * schwarzschildRadius,
    isco: 3 * schwarzschildRadius,
    surfaceGravity: lightSpeed ** 4 / (4 * gravitation * massKg),
    hawkingTemperature:
      (reducedPlanck * lightSpeed ** 3) / (8 * Math.PI * gravitation * massKg * boltzmann),
  };
};

const formatDistance = (meters) => {
  if (meters < 1) return `${formatScientific(meters * 1e3)} mm`;
  if (meters < 1e3) return `${formatScientific(meters)} m`;
  if (meters < 1e9) return `${formatScientific(meters / 1e3)} km`;
  if (meters < 1e15) return `${formatScientific(meters / PHYSICS.astronomicalUnitM)} AU`;
  return `${formatScientific(meters / PHYSICS.lightYearM)} ly`;
};

const CMB_TEMPERATURE_K = 2.725;

const BLACK_HOLE_PRESETS = [
  { label: "Earth", value: Math.log10(5.9722e24 / PHYSICS.solarMassKg) },
  { label: "Sun (1 M☉)", value: 0 },
  { label: "Cygnus X-1 (21 M☉)", value: Math.log10(21) },
  { label: "Sagittarius A* (4.3M M☉)", value: Math.log10(4.3e6) },
  { label: "M87* (6.5B M☉)", value: Math.log10(6.5e9) },
  { label: "TON 618 (66B M☉)", value: Math.log10(6.6e10) },
];
const MIN_LOG_MASS = -6;
const MAX_LOG_MASS = 11;

const PRECISIONS = [
  { label: "FP32", value: "fp32", bytesPerParam: 4 },
  { label: "FP16 / BF16", value: "fp16", bytesPerParam: 2 },
  { label: "INT8", value: "int8", bytesPerParam: 1 },
  { label: "INT4 / Q4_K_M", value: "int4", bytesPerParam: 4.85 / 8 },
];
const CONTEXTS = [
  { label: "4K", value: 4096 },
  { label: "8K", value: 8192 },
  { label: "16K", value: 16384 },
  { label: "32K", value: 32768 },
  { label: "64K", value: 65536 },
  { label: "128K", value: 131072 },
];
const BATCHES = [1, 2, 4, 8, 16].map((size) => ({ label: String(size), value: size }));
const PARAM_PRESETS = [1, 3, 8, 13, 32, 70, 405].map((size) => ({ label: `${size}B`, value: size }));
const MIN_PARAMS_B = 1;
const MAX_PARAMS_B = 405;
const PARAM_SLIDER_STEPS = 1000;

const KV_ELEMENTS_BY_PARAMS_B = [
  [1, 2 * 16 * 8 * 64],
  [3, 2 * 28 * 8 * 128],
  [8, 2 * 32 * 8 * 128],
  [70, 2 * 80 * 8 * 128],
  [405, 2 * 126 * 8 * 128],
];
const RUNTIME_BASE_GB = 0.8;
const ACTIVATION_FRACTION = 0.05;

const HARDWARE_TIERS = [
  { name: "Apple M4 Unified 16GB", usableGB: 11 },
  { name: "RTX 4090 24GB", usableGB: 22 },
  { name: "A100 80GB", usableGB: 76 },
];
const CLUSTER_NODE_GB = 76;

const kvElementsPerToken = (paramsB) => {
  const table = KV_ELEMENTS_BY_PARAMS_B;
  if (paramsB <= table[0][0]) return table[0][1];
  for (let i = 0; i < table.length - 1; i += 1) {
    const [lowParams, lowElements] = table[i];
    const [highParams, highElements] = table[i + 1];
    if (paramsB <= highParams) {
      const progress = Math.log(paramsB / lowParams) / Math.log(highParams / lowParams);
      return Math.exp(Math.log(lowElements) + progress * Math.log(highElements / lowElements));
    }
  }
  return table[table.length - 1][1];
};

const recommendHardware = (totalGB) => {
  const tier = HARDWARE_TIERS.find((candidate) => totalGB <= candidate.usableGB);
  if (tier) {
    return {
      name: tier.name,
      detail: `${Math.round((totalGB / tier.usableGB) * 100)}% of ~${tier.usableGB} GB usable`,
    };
  }
  return {
    name: "Multi-GPU Cluster",
    detail: `at least ${Math.ceil(totalGB / CLUSTER_NODE_GB)}× A100 80GB`,
  };
};

const estimateVram = ({ paramsB, precision, contextTokens, batch }) => {
  const weightsGB = paramsB * precision.bytesPerParam;
  const kvBytes = precision.value === "fp32" ? 4 : 2;
  const kvCacheGB = (kvElementsPerToken(paramsB) * kvBytes * contextTokens * batch) / 1e9;
  const activationsGB = RUNTIME_BASE_GB + ACTIVATION_FRACTION * weightsGB;
  const overheadGB = kvCacheGB + activationsGB;
  const totalGB = weightsGB + overheadGB;
  return { weightsGB, overheadGB, totalGB, hardware: recommendHardware(totalGB) };
};

const paramsFromSlider = (position) => {
  const raw = MAX_PARAMS_B ** (position / PARAM_SLIDER_STEPS);
  return raw < 10 ? Math.round(raw * 10) / 10 : Math.round(raw);
};

const sliderFromParams = (paramsB) =>
  Math.round((Math.log(paramsB / MIN_PARAMS_B) / Math.log(MAX_PARAMS_B / MIN_PARAMS_B)) * PARAM_SLIDER_STEPS);

const resolveIcon = (icon) => {
  if (typeof icon !== "string" || !icon.trim()) return null;
  if (DIRECT_URL.test(icon)) return { type: "image", src: icon };
  if (IMAGE_PATH.test(icon)) {
    const src = publicUrl(icon);
    return src ? { type: "image", src } : null;
  }
  return icon.length <= 4 ? { type: "glyph", text: icon } : null;
};

function PillGroup({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
          className="cursor-target rounded-md border border-white/15 bg-black/50 px-3 py-2 font-body text-sm font-medium tabular-nums text-white/75 transition-colors hover:border-white/40 aria-pressed:border-bright-purple/75 aria-pressed:bg-bright-purple/15 aria-pressed:text-white"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

function Field({ label, readout, children }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-3 font-body text-base font-semibold">
        <span>{label}</span>
        {readout && <span className="font-mono text-sm tabular-nums text-bright-purple">{readout}</span>}
      </div>
      {children}
    </div>
  );
}

function Stat({ label, value, unit, note }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-body text-sm text-white/65">{label}</span>
      <span className="font-body text-xl font-semibold leading-tight tabular-nums text-white">
        {value}{unit && <span className="ms-1.5 text-base">{unit}</span>}
      </span>
      {note && <span className="font-body text-sm text-white/60">{note}</span>}
    </div>
  );
}

function VramEstimator() {
  const [paramsB, setParamsB] = useState(8);
  const [precisionKey, setPrecisionKey] = useState("fp16");
  const [contextTokens, setContextTokens] = useState(8192);
  const [batch, setBatch] = useState(1);

  const precision = PRECISIONS.find((option) => option.value === precisionKey);
  const estimate = estimateVram({ paramsB, precision, contextTokens, batch });

  return (
    <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-[8vw]">
        <div className="flex min-w-0 flex-col gap-7">
          <Field label="Parameters" readout={`${paramsB}B`}>
            <input
              type="range"
              min={0}
              max={PARAM_SLIDER_STEPS}
              value={sliderFromParams(paramsB)}
              onChange={(event) => setParamsB(paramsFromSlider(Number(event.target.value)))}
              aria-label="Parameter count in billions"
              className="cursor-target w-full accent-bright-purple"
            />
            <PillGroup label="Common model sizes" options={PARAM_PRESETS} value={paramsB} onChange={setParamsB} />
          </Field>
          <Field label="Precision">
            <PillGroup
              label="Precision"
              options={PRECISIONS}
              value={precisionKey}
              onChange={setPrecisionKey}
            />
          </Field>
          <Field label="Context length">
            <PillGroup label="Context length" options={CONTEXTS} value={contextTokens} onChange={setContextTokens} />
          </Field>
          <Field label="Batch size">
            <PillGroup label="Batch size" options={BATCHES} value={batch} onChange={setBatch} />
          </Field>
        </div>
        <div className="flex flex-col gap-7 border-t border-white/15 pt-7 lg:border-s lg:border-t-0 lg:ps-12 lg:pt-0" aria-live="polite">
          <div>
            <p className="font-body text-base text-white/75">Estimated VRAM</p>
            <p className="mt-2 font-head text-4xl tabular-nums text-green md:text-5xl">
              {formatGigabytes(estimate.totalGB)} <span className="text-2xl">GB</span>
            </p>
          </div>
          <Stat label="Suggested hardware" value={estimate.hardware.name} note={estimate.hardware.detail} />
          <div className="grid grid-cols-2 gap-5 border-t border-white/10 pt-6">
            <Stat label="Model weights" value={formatGigabytes(estimate.weightsGB)} unit="GB" />
            <Stat label="Cache and overhead" value={formatGigabytes(estimate.overheadGB)} unit="GB" />
          </div>
          <details className="font-body text-sm leading-relaxed text-white/65">
            <summary className="cursor-pointer text-white/80">How this is estimated</summary>
            <p className="mt-3 max-w-prose">
              Weights use the selected precision. The cache assumes a Llama-style model with eight KV heads and
              a 16-bit cache, or 32-bit for FP32. The estimate adds {RUNTIME_BASE_GB} GB for the runtime
              and {ACTIVATION_FRACTION * 100}% of the model weight size for activations.
            </p>
          </details>
        </div>
    </div>
  );
}

const DIAGRAM_SIZE = 340;
const DIAGRAM_CENTER = DIAGRAM_SIZE / 2;
const MAX_ISCO_PX = 150;
const MIN_HORIZON_PX = 20;

function HorizonDiagram({ logMass, reduceMotion }) {
  const massProgress = (logMass - MIN_LOG_MASS) / (MAX_LOG_MASS - MIN_LOG_MASS);
  const horizonPx = MIN_HORIZON_PX + (MAX_ISCO_PX / 3 - MIN_HORIZON_PX) * massProgress;
  const photonPx = horizonPx * 1.5;
  const iscoPx = horizonPx * 3;
  const tick = (radius, label, labelY) => (
    <g key={label}>
      <line
        x1={DIAGRAM_CENTER + radius}
        y1={DIAGRAM_CENTER - 4}
        x2={DIAGRAM_CENTER + radius}
        y2={DIAGRAM_CENTER + 4}
        stroke="#EAEAEA"
        strokeOpacity="0.7"
      />
      <text
        x={DIAGRAM_CENTER + radius}
        y={DIAGRAM_CENTER + labelY}
        textAnchor="middle"
        fontSize="9"
        fill="#EAEAEA"
        fillOpacity="0.7"
        fontFamily="'IBM Plex Mono', monospace"
      >
        {label}
      </text>
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${DIAGRAM_SIZE} ${DIAGRAM_SIZE}`}
      role="img"
      aria-label="Cross-section of the event horizon, photon sphere and innermost stable circular orbit"
      className="mx-auto w-full max-w-sm"
    >
      <circle
        cx={DIAGRAM_CENTER}
        cy={DIAGRAM_CENTER}
        r={iscoPx}
        fill="#9A70F5"
        fillOpacity="0.06"
        stroke="#9A70F5"
        strokeOpacity="0.45"
      />
      <circle
        cx={DIAGRAM_CENTER}
        cy={DIAGRAM_CENTER}
        r={photonPx}
        fill="none"
        stroke="#EAEAEA"
        strokeOpacity="0.6"
        strokeDasharray="4 4"
      />
      <circle
        cx={DIAGRAM_CENTER}
        cy={DIAGRAM_CENTER}
        r={horizonPx}
        fill="#000000"
        stroke="#9A70F5"
        strokeWidth="1.5"
      />
      {!reduceMotion && (
        <g>
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${DIAGRAM_CENTER} ${DIAGRAM_CENTER}`}
            to={`360 ${DIAGRAM_CENTER} ${DIAGRAM_CENTER}`}
            dur="14s"
            repeatCount="indefinite"
          />
          <circle cx={DIAGRAM_CENTER + iscoPx} cy={DIAGRAM_CENTER} r="3" fill="#EAEAEA" />
        </g>
      )}
      <line
        x1={DIAGRAM_CENTER}
        y1={DIAGRAM_CENTER}
        x2={DIAGRAM_CENTER + iscoPx}
        y2={DIAGRAM_CENTER}
        stroke="#EAEAEA"
        strokeOpacity="0.25"
        strokeDasharray="2 3"
      />
      {tick(horizonPx, "rs", -9)}
      {tick(photonPx, "1.5 rs", 16)}
      {tick(iscoPx, "3 rs", -9)}
    </svg>
  );
}

function SchwarzschildLab({ reduceMotion }) {
  const [logMass, setLogMass] = useState(0);
  const solarMasses = 10 ** logMass;
  const hole = describeBlackHole(solarMasses);
  const activePreset = BLACK_HOLE_PRESETS.find((preset) => Math.abs(preset.value - logMass) < 0.005);
  const absorbsCmb = hole.hawkingTemperature < CMB_TEMPERATURE_K;

  return (
    <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-[8vw]">
        <div className="flex min-w-0 flex-col gap-7">
          <Field label="Mass preset">
            <PillGroup
              label="Mass presets"
              options={BLACK_HOLE_PRESETS}
              value={activePreset?.value}
              onChange={setLogMass}
            />
          </Field>
          <Field label="Mass" readout={`${formatScientific(solarMasses)} M☉`}>
            <input
              type="range"
              min={MIN_LOG_MASS}
              max={MAX_LOG_MASS}
              step={0.01}
              value={logMass}
              onChange={(event) => setLogMass(Number(event.target.value))}
              aria-label="Black hole mass, logarithmic, in solar masses"
              className="cursor-target w-full accent-bright-purple"
            />
            <span className="font-mono text-xs tabular-nums text-white/60">
              {formatScientific(hole.massKg)} kg · logarithmic scale
            </span>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2" aria-live="polite">
            <Stat label="Schwarzschild radius" value={formatDistance(hole.schwarzschildRadius)} note="rs = 2GM / c²" />
            <Stat label="Photon sphere" value={formatDistance(hole.photonSphere)} note="1.5 rs" />
            <Stat label="ISCO" value={formatDistance(hole.isco)} note="3 rs" />
            <Stat
              label="Surface gravity"
              value={formatScientific(hole.surfaceGravity)}
              unit="m/s²"
              note="κ = c⁴ / 4GM"
            />
            <Stat
              label="Hawking temperature"
              value={formatScientific(hole.hawkingTemperature)}
              unit="K"
              note={absorbsCmb ? "Below the 2.725 K CMB: net absorber" : "Above the 2.725 K CMB: net emitter"}
            />
          </div>
        </div>
        <figure className="flex flex-col items-center">
          <HorizonDiagram logMass={logMass} reduceMotion={reduceMotion} />
          <figcaption className="max-w-sm text-center font-body text-sm leading-relaxed text-white/65">
            From the center out, the rings mark the event horizon, photon sphere and innermost stable circular orbit.
          </figcaption>
        </figure>
    </div>
  );
}

const LAB_TABS = ["LLM memory", "Black hole radius"];

function ComputeLab({ reduceMotion }) {
  const [activeTab, setActiveTab] = useState(LAB_TABS[0]);
  return (
    <section className="mt-16 md:mt-20">
      <h2 className="font-head text-2xl leading-tight md:text-3xl">Calculators</h2>
      <div className="mt-5 mb-9 flex flex-wrap gap-x-7 border-b border-white/15">
        {LAB_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className="cursor-target border-b-2 border-transparent py-3 font-body text-base font-semibold text-white/60 transition-colors hover:text-white aria-pressed:border-bright-purple aria-pressed:text-white"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </button>
        ))}
      </div>
      <motion.div key={activeTab} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}>
        {activeTab === LAB_TABS[0] ? <VramEstimator /> : <SchwarzschildLab reduceMotion={reduceMotion} />}
      </motion.div>
    </section>
  );
}

function ToolIcon({ icon }) {
  const resolved = resolveIcon(icon);
  if (!resolved) return null;
  return (
    <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden">
      {resolved.type === "image" ? (
        <img src={resolved.src} alt="" loading="lazy" className="size-full object-contain" />
      ) : (
        <span aria-hidden="true" className="text-lg">
          {resolved.text}
        </span>
      )}
    </span>
  );
}

function CopyInstallButton({ command }) {
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef(null);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
    } catch (error) {
      logToolsError("CLIPBOARD_WRITE_ERROR", error, {
        severity: "LOW",
        impact: "Install command was not copied",
        solution: "Copy the command shown next to the button manually",
      });
      return;
    }
    setCopied(true);
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), COPIED_RESET_MS);
  };

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy install command: ${command}`}
      className="cursor-target shrink-0 p-3 text-white/70 hover:text-white"
    >
      {copied ? <Check className="size-4 text-green" /> : <Copy className="size-4" />}
      <span className="sr-only" aria-live="polite">{copied ? "Copied" : ""}</span>
    </button>
  );
}

function ToolEntry({ tool }) {
  return (
    <li className="grid items-center gap-6 border-b border-white/15 py-9 first:pt-0 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <ToolIcon icon={tool.icon} />
          <h2 className="font-head text-2xl leading-tight text-balance md:text-3xl">{tool.title}</h2>
        </div>
        {tool.desc && <p className="mt-3 max-w-prose font-body text-base leading-relaxed text-white/70">{tool.desc}</p>}
      </div>
      <div className="flex min-w-0 flex-col items-start gap-4">
        {tool.install && (
          <div className="flex w-full items-center justify-between gap-2 rounded-md border border-white/15 bg-black/70 ps-4">
            <code className="min-w-0 py-3 font-mono text-sm leading-relaxed">{tool.install}</code>
            <CopyInstallButton command={tool.install} />
          </div>
        )}
        <div className="flex flex-wrap gap-6 font-body text-base font-semibold text-bright-purple">
          {tool.url && <a href={tool.url} target="_blank" rel="noopener noreferrer" className="cursor-target inline-flex items-center gap-2 hover:text-white">Open tool <ArrowUpRight className="size-4" /></a>}
          {tool.repo_link && <a href={tool.repo_link} target="_blank" rel="noopener noreferrer" className="cursor-target inline-flex items-center gap-2 hover:text-white"><Github className="size-4" /> Source code</a>}
        </div>
      </div>
    </li>
  );
}

function ToolsDirectory() {
  const [items, setItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    let cancelled = false;
    fetchTools()
      .then(({ items }) => {
        if (!cancelled) setItems(items);
      })
      .catch((error) => {
        if (!cancelled) logToolsError("SUPABASE_FETCH_ERROR", error, {
          severity: "HIGH",
          impact: "Only built-in tools are available",
          solution: "Check Supabase connection and the tools table",
        });
      });
    return () => { cancelled = true; };
  }, []);

  const tools = useMemo(() => {
    const featured = items.find(isFeaturedDuplicate);
    return [
      { ...FEATURED_TOOL, ...featured },
      ...items.filter((tool) => !isFeaturedDuplicate(tool)),
    ];
  }, [items]);
  const categories = ["All", ...new Set(tools.flatMap((tool) => tool.categories ?? []))];
  const visible = tools.filter((tool) => activeCategory === "All" || tool.categories?.includes(activeCategory));

  return (
    <>
      {tools.length > 1 && categories.length > 1 && (
        <div className="archive-filters">
          <CategoryFilter
            archive
            categories={categories}
            activeCategory={activeCategory}
            onSelect={setActiveCategory}
            counts={Object.fromEntries(categories.map((category) => [
              category, tools.filter((tool) => category === "All" || tool.categories?.includes(category)).length,
            ]))}
            layoutId="tools-category"
          />
        </div>
      )}
      <ul>{visible.map((tool) => <ToolEntry key={tool.id ?? tool.title} tool={tool} />)}</ul>
    </>
  );
}

export default function Tools() {
  const reduceMotion = useReducedMotion();
  return (
    <section className="archive-page">
      <PageHeader archive eyebrow="AI & space" title="Tools" />
      <ToolsDirectory />
      <ComputeLab reduceMotion={reduceMotion} />
    </section>
  );
}
