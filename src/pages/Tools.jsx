import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";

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
  desc: "Open-source agent skills that catch vulnerabilities, compliance gaps, performance bottlenecks and architectural traps in vibe-coded apps before they ship.",
  status: "Live",
  categories: ["AI / Agent Skills", "Security", "Open Source"],
  tags: ["vibe-code-security", "vibe-code-compliance", "vibe-code-perf", "vibe-code-principles"],
  install: "npx skills add R3Nexe/vibe-code-checklist",
  repo_link: "https://github.com/R3Nexe/vibe-code-checklist",
  repoLabel: "View Repo",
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

const statusTone = (status) => {
  const normalized = String(status ?? "").toLowerCase();
  if (normalized === "live") return "bg-green";
  if (normalized === "beta" || normalized === "experiment" || normalized === "experimental") {
    return "bg-bright-purple";
  }
  return "bg-white/30";
};

function PillGroup({ label, options, value, onChange, size = "sm" }) {
  const sizing = size === "lg" ? "px-5 py-2 text-sm" : "px-3 py-1.5 text-xs";
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(option.value)}
            className={`cursor-target rounded-full border font-mono font-medium tabular-nums uppercase tracking-[0.06em] transition-[color,background-color,border-color,transform] duration-200 ease-out active:scale-[0.97] ${sizing} ${
              isActive
                ? "border-bright-purple bg-bright-purple text-white"
                : "border-white/15 text-white/70 hover:border-white/40 hover:text-white"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

function Field({ label, readout, children }) {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{label}</span>
        {readout && <span className="font-mono text-sm tabular-nums text-white">{readout}</span>}
      </div>
      {children}
    </div>
  );
}

function Stat({ label, value, unit, tone = "text-white", note }) {
  return (
    <div className="flex min-h-[5.5rem] flex-col gap-1 border-t border-white/10 pt-3">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/55">{label}</span>
      <span className={`font-head text-xl leading-tight tabular-nums ${tone}`}>
        {value}
        {unit && <span className="ml-1.5 font-mono text-xs tabular-nums text-white/55">{unit}</span>}
      </span>
      {note && <span className="font-body text-xs tabular-nums text-white/50">{note}</span>}
    </div>
  );
}

function LabPanel({ children }) {
  return (
    <div className="group relative border border-white/10 bg-black/60 p-6">
      <span className="card-target card-target--tl" />
      <span className="card-target card-target--br" />
      {children}
    </div>
  );
}

function SectionHeading({ index, title, note }) {
  return (
    <div className="mb-8 flex flex-col gap-1.5">
      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-bright-purple/80">{index}</p>
      <h2 className="font-head text-xl text-white md:text-2xl">{title}</h2>
      {note && <p className="max-w-xl font-body text-sm text-white/60">{note}</p>}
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
    <div className="grid flex-1 gap-8 lg:grid-cols-2">
      <LabPanel>
        <div className="flex flex-col gap-6">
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
          <Field label="Precision / Quantization">
            <PillGroup
              label="Precision"
              options={PRECISIONS}
              value={precisionKey}
              onChange={setPrecisionKey}
            />
          </Field>
          <Field label="Context Length">
            <PillGroup label="Context length" options={CONTEXTS} value={contextTokens} onChange={setContextTokens} />
          </Field>
          <Field label="Batch Size">
            <PillGroup label="Batch size" options={BATCHES} value={batch} onChange={setBatch} />
          </Field>
        </div>
      </LabPanel>
      <LabPanel>
        <div className="flex flex-col gap-5" aria-live="polite">
          <Stat label="Model Weights" value={formatGigabytes(estimate.weightsGB)} unit="GB" />
          <Stat label="KV Cache + Activation Overhead" value={formatGigabytes(estimate.overheadGB)} unit="GB" />
          <Stat
            label="Total VRAM"
            value={formatGigabytes(estimate.totalGB)}
            unit="GB"
            tone="text-green"
          />
          <Stat
            label="Hardware Recommendation"
            value={estimate.hardware.name}
            note={estimate.hardware.detail}
          />
          <p className="border-t border-white/10 pt-3 font-body text-xs leading-relaxed text-white/50">
            Weights = parameters × bytes per weight (Q4_K_M ≈ 4.85 bits). KV cache assumes a Llama-3 style
            GQA layout with 8 KV heads and a 16-bit cache. Overhead adds {RUNTIME_BASE_GB} GB runtime
            plus {ACTIVATION_FRACTION * 100}% of weights for activations. Estimates, not benchmarks.
          </p>
        </div>
      </LabPanel>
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
    <div className="grid flex-1 gap-8 lg:grid-cols-2">
      <LabPanel>
        <div className="flex flex-col gap-6">
          <Field label="Mass Preset">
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
            <span className="font-mono text-[10px] tabular-nums text-white/45">
              {formatScientific(hole.massKg)} kg · logarithmic scale
            </span>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2" aria-live="polite">
            <Stat label="Schwarzschild Radius" value={formatDistance(hole.schwarzschildRadius)} note="rs = 2GM / c²" />
            <Stat label="Photon Sphere" value={formatDistance(hole.photonSphere)} note="1.5 rs" />
            <Stat label="ISCO" value={formatDistance(hole.isco)} note="3 rs" />
            <Stat
              label="Surface Gravity"
              value={formatScientific(hole.surfaceGravity)}
              unit="m/s²"
              note="κ = c⁴ / 4GM"
            />
            <Stat
              label="Hawking Temperature"
              value={formatScientific(hole.hawkingTemperature)}
              unit="K"
              note={absorbsCmb ? "Below the 2.725 K CMB: net absorber" : "Above the 2.725 K CMB: net emitter"}
            />
          </div>
        </div>
      </LabPanel>
      <LabPanel>
        <HorizonDiagram logMass={logMass} reduceMotion={reduceMotion} />
        <ul className="mt-4 flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/60">
          <li>Solid purple — event horizon, rs</li>
          <li>Dashed — photon sphere, 1.5 rs</li>
          <li>Outer ring — ISCO, 3 rs</li>
          <li className="normal-case tracking-normal text-white/45">
            Ring ratios are exact. Absolute size is log-compressed so every mass fits the frame.
          </li>
        </ul>
      </LabPanel>
    </div>
  );
}

const LAB_TABS = [
  { label: "LLM VRAM Estimator", value: "vram" },
  { label: "Black Hole Schwarzschild Lab", value: "blackhole" },
];

function ComputeLab({ reduceMotion }) {
  const [activeTab, setActiveTab] = useState("vram");
  return (
    <div className="flex flex-col gap-8">
      <PillGroup label="Lab tool" options={LAB_TABS} value={activeTab} onChange={setActiveTab} size="lg" />
      <motion.div
        key={activeTab}
        className="flex min-h-[34rem] lg:min-h-[38rem] flex-col"
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
      >
        {activeTab === "vram" ? <VramEstimator /> : <SchwarzschildLab reduceMotion={reduceMotion} />}
      </motion.div>
    </div>
  );
}

function ToolIcon({ icon }) {
  const resolved = resolveIcon(icon);
  if (!resolved) return null;
  return (
    <span className="flex size-10 shrink-0 items-center justify-center overflow-hidden border border-white/10 bg-black">
      {resolved.type === "image" ? (
        <img src={resolved.src} alt="" loading="lazy" className="size-full object-cover" />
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
      className="btn-bracket btn-bracket--primary cursor-target"
    >
      <span className="btn-bracket-corner" />
      <span className="inline-grid" aria-live="polite">
        <span className={`col-start-1 row-start-1 ${copied ? "invisible" : ""}`}>Copy Install</span>
        <span className={`col-start-1 row-start-1 ${copied ? "" : "invisible"}`}>Copied!</span>
      </span>
    </button>
  );
}

function ToolEntry({ tool, position, reduceMotion }) {
  const categories = Array.isArray(tool.categories) ? tool.categories : [];
  const tags = Array.isArray(tool.tags) ? tool.tags : [];
  return (
    <motion.li
      className="flex flex-col gap-4 border-t border-white/10 py-6"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
      animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: Math.min(position * 0.04, 0.3), ease: EASE_OUT }}
    >
      <div className="flex items-start gap-4">
        <ToolIcon icon={tool.icon} />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <h3 className="font-head text-base text-white md:text-lg">{tool.title}</h3>
            {tool.status && (
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/70">
                <span aria-hidden="true" className={`size-1.5 rounded-full ${statusTone(tool.status)}`} />
                {tool.status}
              </span>
            )}
          </div>
          {categories.length > 0 && (
            <p className="font-sub-head text-[10px] font-semibold uppercase tracking-[0.14em] text-bright-purple/80">
              {categories.join(" · ")}
            </p>
          )}
        </div>
      </div>
      <p className="font-body text-sm leading-relaxed text-white/70">{tool.desc}</p>
      {tags.length > 0 && (
        <ul aria-label="Included skills" className="flex flex-wrap gap-1.5">
          {tags.map((tag) => (
            <li
              key={tag}
              className="border border-white/15 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-white/55"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
      {tool.install && (
        <code className="block overflow-x-auto whitespace-nowrap border border-white/10 bg-black/60 px-3 py-2 font-mono text-xs text-white/80">
          {tool.install}
        </code>
      )}
      {(tool.url || tool.repo_link || tool.install) && (
        <div className="flex flex-wrap gap-3">
          {tool.install && <CopyInstallButton command={tool.install} />}
          {tool.url && (
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-bracket btn-bracket--primary cursor-target"
            >
              <span className="btn-bracket-corner" />
              Launch
            </a>
          )}
          {tool.repo_link && (
            <a
              href={tool.repo_link}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-bracket btn-bracket--ghost cursor-target"
            >
              <span className="btn-bracket-corner" />
              {tool.repoLabel ?? "Source"}
            </a>
          )}
        </div>
      )}
    </motion.li>
  );
}

function DirectoryNotice({ title, children, action }) {
  return (
    <div className="group relative flex flex-col items-center gap-4 border border-white/10 bg-black/60 px-6 py-14 text-center">
      <span className="card-target card-target--tl" />
      <span className="card-target card-target--br" />
      <h3 className="font-head text-lg text-white">{title}</h3>
      <p className="max-w-md font-body text-sm text-white/65">{children}</p>
      {action}
    </div>
  );
}

function CrmPrompt() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-white/10 py-5">
      <p className="font-body text-sm text-white/65">
        No custom tools published yet — deploy utilities from the CRM
      </p>
      <Link to="/admin" className="btn-bracket btn-bracket--ghost cursor-target">
        <span className="btn-bracket-corner" />
        Open CRM
      </Link>
    </div>
  );
}

function DirectorySkeleton() {
  return (
    <ul role="status" aria-label="Loading tools" className="grid gap-x-12 md:grid-cols-2">
      {Array.from({ length: 2 }, (_, i) => (
        <li key={i} className="flex flex-col gap-3 border-t border-white/10 py-6">
          <span className="h-4 w-1/2 bg-white/10 motion-safe:animate-pulse" />
          <span className="h-3 w-5/6 bg-white/5 motion-safe:animate-pulse" />
          <span className="h-3 w-2/3 bg-white/5 motion-safe:animate-pulse" />
        </li>
      ))}
    </ul>
  );
}

function ToolsDirectory({ reduceMotion }) {
  const [directory, setDirectory] = useState({ items: [], tableMissing: false });
  const [loadState, setLoadState] = useState("loading");
  const [errorMessage, setErrorMessage] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");

  const loadTools = useCallback(() => {
    setLoadState("loading");
    setErrorMessage(null);
    fetchTools()
      .then((result) => {
        setDirectory(result);
        setLoadState("ready");
      })
      .catch((error) => {
        logToolsError("SUPABASE_FETCH_ERROR", error, {
          severity: "HIGH",
          impact: "Deployed tools directory cannot display data",
          solution: "Check Supabase connection and the tools table",
        });
        setErrorMessage(error.message);
        setLoadState("error");
      });
  }, []);

  useEffect(() => {
    loadTools();
  }, [loadTools]);

  const { items, tableMissing } = directory;

  const tools = useMemo(() => {
    if (loadState !== "ready") return [FEATURED_TOOL];
    const remoteFeatured = items.find(isFeaturedDuplicate);
    const featuredEntry = remoteFeatured
      ? {
          ...FEATURED_TOOL,
          ...remoteFeatured,
          categories:
            Array.isArray(remoteFeatured.categories) && remoteFeatured.categories.length > 0
              ? remoteFeatured.categories
              : FEATURED_TOOL.categories,
          tags:
            Array.isArray(remoteFeatured.tags) && remoteFeatured.tags.length > 0
              ? remoteFeatured.tags
              : FEATURED_TOOL.tags,
        }
      : FEATURED_TOOL;
    return [featuredEntry, ...items.filter((tool) => !isFeaturedDuplicate(tool))];
  }, [items, loadState]);

  const categories = useMemo(
    () => ["All", ...new Set(tools.flatMap((tool) => (Array.isArray(tool.categories) ? tool.categories : [])))],
    [tools],
  );

  const counts = useMemo(() => {
    const tally = { All: tools.length };
    tools.forEach((tool) =>
      (Array.isArray(tool.categories) ? tool.categories : []).forEach((category) => {
        tally[category] = (tally[category] ?? 0) + 1;
      }),
    );
    return tally;
  }, [tools]);

  const visibleTools =
    activeCategory === "All"
      ? tools
      : tools.filter((tool) => Array.isArray(tool.categories) && tool.categories.includes(activeCategory));

  const hasCustomTools = !tableMissing && items.length > 0;

  return (
    <div className="flex flex-col gap-8">
      <CategoryFilter
        categories={categories}
        activeCategory={activeCategory}
        onSelect={setActiveCategory}
        counts={counts}
        layoutId="tools-category-pill"
      />
      <ul className="grid gap-x-12 border-b border-white/10 md:grid-cols-2">
        {visibleTools.map((tool, position) => (
          <ToolEntry
            key={tool.id ?? tool.title}
            tool={tool}
            position={position}
            reduceMotion={reduceMotion}
          />
        ))}
      </ul>
      {loadState === "loading" && <DirectorySkeleton />}
      {loadState === "error" && (
        <DirectoryNotice
          title="Tools Directory Offline"
          action={
            <button
              type="button"
              onClick={loadTools}
              className="btn-bracket btn-bracket--primary cursor-target"
            >
              <span className="btn-bracket-corner" />
              Retry
            </button>
          }
        >
          {errorMessage || "Tools could not be loaded."}
        </DirectoryNotice>
      )}
      {loadState === "ready" && !hasCustomTools && <CrmPrompt />}
    </div>
  );
}

const Tools = () => {
  const reduceMotion = useReducedMotion();
  return (
    <section className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-28 sm:px-6">
      <PageHeader
        eyebrow="Orbital Utilities // AI & Space Lab"
        title="Tools"
        meta="INTERACTIVE LAB + DEPLOYED UTILITIES"
      />
      <div className="mt-10 flex flex-col gap-20">
        <div>
          <SectionHeading
            index="01 // Deployed Utilities"
            title="Tools Directory"
            note="Utilities shipped from the mission CRM, pulled live from the archive."
          />
          <ToolsDirectory reduceMotion={reduceMotion} />
        </div>
        <div>
          <SectionHeading
            index="02 // Event Horizon & ML Compute Lab"
            title="Interactive Lab"
            note="Two calculators that run entirely in your browser: size a model against real hardware, or measure a black hole."
          />
          <ComputeLab reduceMotion={reduceMotion} />
        </div>
      </div>
    </section>
  );
};

export default Tools;
