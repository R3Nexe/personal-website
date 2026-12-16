import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import { AsciiFilterSkeleton, AsciiLedgerSkeleton, AsciiReveal } from "../components/AsciiSkeletons";
import CategoryFilter from "../components/CategoryFilter";
import FloatingCursorPreview from "../components/FloatingCursorPreview";
import PageHeader from "../components/PageHeader";
import { publicUrl } from "../lib/assets";
import { fetchUses } from "../lib/dataService";

const ALL_CATEGORY = "All";
const UNCATEGORIZED = "Other";
const PREFERRED_CATEGORIES = [
  "Hardware",
  "Development",
  "Software",
  "EveryDay Carry",
  "Productivity",
  "Gaming",
  "Art",
  "Security",
];
const SKELETON_ROWS = 6;
const EASE_OUT = [0.23, 1, 0.32, 1];

const pad = (value) => String(value).padStart(2, "0");

const isDirectUrl = (path) => /^(https?:\/\/|\/)/.test(path);

const resolveAssetUrl = (img) => (img && isDirectUrl(img) ? img : img ? publicUrl(img) : null);

const categoriesOf = (item) => (Array.isArray(item.categories) ? item.categories : []);

const primaryCategoryOf = (item) => categoriesOf(item)[0] ?? UNCATEGORIZED;

const rowKeyOf = (item) => String(item.id ?? item.title);

const orderCategories = (items) => {
  const present = new Set(items.flatMap(categoriesOf));
  const preferred = PREFERRED_CATEGORIES.filter((category) => present.has(category));
  const extras = [...present].filter((category) => !PREFERRED_CATEGORIES.includes(category));
  return [...preferred, ...extras];
};

const matchesQuery = (item, query) =>
  [item.title, item.desc, item.specs, ...categoriesOf(item)]
    .filter(Boolean)
    .some((field) => String(field).toLowerCase().includes(query));

const groupByPrimaryCategory = (items, categoryOrder) => {
  const buckets = new Map();
  for (const item of items) {
    const label = primaryCategoryOf(item);
    if (!buckets.has(label)) buckets.set(label, []);
    buckets.get(label).push(item);
  }
  const rank = (label) => {
    const position = categoryOrder.indexOf(label);
    return position === -1 ? categoryOrder.length : position;
  };
  return [...buckets.entries()]
    .sort(([a], [b]) => rank(a) - rank(b))
    .map(([label, groupItems]) => ({ label, items: groupItems }));
};

function CategoryBadges({ item }) {
  return (
    <>
      {categoriesOf(item).map((category) => (
        <span
          key={category}
          className="border border-white/15 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#EAEAEA]/55"
        >
          {category}
        </span>
      ))}
    </>
  );
}

function InspectLink({ link }) {
  return (
    <a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-bracket btn-bracket--ghost cursor-target"
    >
      <span className="btn-bracket-corner" />
      Inspect Gear ↗
    </a>
  );
}

function SchematicPlaceholder({ label }) {
  return (
    <div className="absolute inset-0 flex-center flex-col gap-3 bg-[#050507]" role="img" aria-label={`${label} schematic`}>
      <svg viewBox="0 0 200 150" className="w-3/5 text-bright-purple/70" fill="none" stroke="currentColor" strokeWidth="1" aria-hidden="true">
        <rect x="30" y="25" width="140" height="100" />
        <rect x="45" y="40" width="110" height="70" strokeDasharray="3 3" opacity="0.6" />
        <line x1="100" y1="25" x2="100" y2="125" opacity="0.4" />
        <line x1="30" y1="75" x2="170" y2="75" opacity="0.4" />
        <circle cx="100" cy="75" r="18" />
        <circle cx="100" cy="75" r="3" fill="currentColor" />
        <path d="M30 40 V25 H45 M155 25 H170 V40 M170 110 V125 H155 M45 125 H30 V110" strokeWidth="2" />
      </svg>
      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/45">
        {label} // No optical capture
      </span>
    </div>
  );
}

function OpticalCell({ item, hasImage }) {
  return (
    <span className="flex shrink-0 items-center justify-end gap-1 self-start pr-2 pt-3 text-[#EAEAEA]/45 lg:self-center lg:pr-0 lg:pt-0">
      {hasImage && (
        <ImageIcon className="size-3.5" role="img" aria-label="Optical capture on file" />
      )}
      {item.link && (
        <a
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Inspect ${item.title}`}
          className="cursor-target p-1.5 transition-[color,transform] duration-150 ease-out hover:text-[#EAEAEA] active:scale-[0.97]"
        >
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </a>
      )}
    </span>
  );
}

function SpecRow({ item, index, imageUrl, isActive, isExpanded, onPointerEnter, onToggle, reduceMotion }) {
  return (
    <li
      onPointerEnter={onPointerEnter}
      className={`manifest-row group grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 border-b border-white/10 lg:grid-cols-[3rem_minmax(0,1.7fr)_minmax(0,1.4fr)_minmax(0,2.2fr)_auto] lg:items-center lg:gap-x-8 lg:pr-3 ${
        isActive ? "bg-white/[0.03] border-b-bright-purple/40" : ""
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isExpanded}
        className="cursor-target grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 gap-y-1.5 px-3 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bright-purple lg:col-span-4 lg:grid-cols-subgrid lg:gap-x-8 lg:items-center lg:py-6"
      >
        <span
          className={`row-span-3 pt-1.5 font-mono text-xs tabular-nums transition-colors duration-200 ease-out lg:row-span-1 lg:pt-0 ${
            isActive ? "text-bright-purple" : "text-[#EAEAEA]/35"
          }`}
        >
          {pad(index + 1)}
        </span>

        <span
          className={`col-start-2 font-sub-head text-lg font-semibold text-[#EAEAEA] transition-[transform,color] duration-200 ease-out group-focus-within:text-bright-purple md:text-2xl lg:col-start-auto [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-2 [@media(hover:hover)_and_(pointer:fine)]:group-hover:text-bright-purple`}
        >
          {item.title}
        </span>

        <span className="col-start-2 flex min-w-0 flex-col gap-1.5 lg:col-start-auto">
          {item.specs && (
            <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#EAEAEA]/55">
              {item.specs}
            </span>
          )}
          <span className="flex flex-wrap gap-1.5">
            <CategoryBadges item={item} />
          </span>
        </span>

        <span className="col-start-2 font-body text-sm leading-relaxed text-[#EAEAEA]/65 lg:col-start-auto lg:line-clamp-3">
          {item.desc}
        </span>
      </button>

      <OpticalCell item={item} hasImage={Boolean(imageUrl)} />

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            className="col-span-full overflow-hidden border-t border-white/10 bg-white/[0.02] lg:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
          >
            <div className="flex flex-col gap-4 px-3 py-4">
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="aspect-[4/3] w-full border border-white/10 object-cover"
                />
              )}
              {item.link ? (
                <div>
                  <InspectLink link={item.link} />
                </div>
              ) : (
                !imageUrl && (
                  <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/45">
                    No further telemetry on file
                  </p>
                )
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

export default function Uses() {
  const reduceMotion = useReducedMotion();
  const [tools, setTools] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [activeCategory, setActiveCategory] = useState(ALL_CATEGORY);
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredKey, setHoveredKey] = useState(null);
  const [expandedKey, setExpandedKey] = useState(null);
  const pointerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    fetchUses()
      .then((items) => {
        if (cancelled) return;
        setTools(items);
        setStatus("ready");
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("🧰 USES ERROR [FETCH_USES]:", {
          timestamp: new Date().toISOString(),
          context: "FETCH_USES",
          error: error.message,
          severity: "HIGH",
          impact: "Equipment manifest cannot display",
          solution: "Check Supabase connection and the uses table",
        });
        setErrorMessage(error.message);
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [reloadToken]);

  const retry = () => {
    setStatus("loading");
    setReloadToken((token) => token + 1);
  };

  const categoryOrder = useMemo(() => orderCategories(tools), [tools]);
  const categories = useMemo(() => [ALL_CATEGORY, ...categoryOrder], [categoryOrder]);

  const counts = useMemo(() => {
    const result = { [ALL_CATEGORY]: tools.length };
    for (const item of tools) {
      for (const category of categoriesOf(item)) {
        result[category] = (result[category] || 0) + 1;
      }
    }
    return result;
  }, [tools]);

  const isGrouped = activeCategory === ALL_CATEGORY && !searchQuery.trim();

  const sections = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const visible = tools.filter(
      (item) =>
        (activeCategory === ALL_CATEGORY || categoriesOf(item).includes(activeCategory)) &&
        (!query || matchesQuery(item, query)),
    );
    const groups = isGrouped
      ? groupByPrimaryCategory(visible, categoryOrder)
      : [{ label: null, items: visible }];

    let nextIndex = 0;
    return groups.map((group) => ({
      label: group.label,
      rows: group.items.map((item) => ({
        item,
        key: rowKeyOf(item),
        index: nextIndex++,
        imageUrl: resolveAssetUrl(item.img),
      })),
    }));
  }, [tools, activeCategory, searchQuery, isGrouped, categoryOrder]);

  const rows = useMemo(() => sections.flatMap((section) => section.rows), [sections]);

  const hoveredRow = rows.find((row) => row.key === hoveredKey);

  const recordPointer = (event) => {
    if (event.pointerType !== "mouse") return false;
    pointerRef.current = { x: event.clientX, y: event.clientY };
    return true;
  };

  const trackHover = (key, event) => {
    if (recordPointer(event)) setHoveredKey(key);
  };

  const toggleExpanded = (key) => setExpandedKey((current) => (current === key ? null : key));

  const renderLedger = () =>
    rows.length === 0 ? (
      <p className="border-b border-white/10 px-3 py-10 font-mono text-[11px] uppercase tracking-[0.16em] text-[#EAEAEA]/50">
        No systems match this query
      </p>
    ) : (
      <div onPointerMove={recordPointer} onPointerLeave={() => setHoveredKey(null)}>
        {sections.map((section, sectionIndex) => (
          <div key={section.label ?? "flat"} className="mb-10 last:mb-0">
            {section.label && (
              <h2 className="flex items-baseline justify-between border-b border-white/20 px-3 pb-2 font-mono text-[11px] uppercase tracking-[0.16em]">
                <span className="tabular-nums text-bright-purple">
                  {pad(sectionIndex + 1)} // {section.label}
                </span>
                <span className="tabular-nums text-[#EAEAEA]/45">{pad(section.rows.length)} units</span>
              </h2>
            )}
            <ul>
              {section.rows.map((row) => (
                <SpecRow
                  key={row.key}
                  item={row.item}
                  index={row.index}
                  imageUrl={row.imageUrl}
                  isActive={hoveredKey === row.key}
                  isExpanded={expandedKey === row.key}
                  onPointerEnter={(event) => trackHover(row.key, event)}
                  onToggle={() => toggleExpanded(row.key)}
                  reduceMotion={reduceMotion}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
    );

  return (
    <section className="relative z-10 flex min-h-screen w-full flex-col items-stretch px-5 pb-28 sm:px-8 lg:px-12 lg:pr-20">
      <PageHeader
        align="left"
        eyebrow="Equipment Manifest // Daily Drive"
        title="My Uses"
        meta={status === "loading" ? "SCANNING MANIFEST" : `${tools.length} INDEXED SYSTEMS`}
      />

      {status !== "error" && (
        <div className="mb-10 min-h-[104px]">
          {status === "loading" ? (
            <AsciiFilterSkeleton
              label="Loading manifest filters"
              className="lg:flex-row lg:items-start lg:justify-between"
            />
          ) : (
            <CategoryFilter
              align="left"
              categories={categories}
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
              counts={counts}
              layoutId="uses-category-pill"
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Search the manifest..."
            />
          )}
        </div>
      )}

      {status === "error" ? (
        <div
          role="alert"
          className="flex max-w-lg flex-col items-start gap-4 border border-white/10 bg-[#0c0c10]/70 p-8"
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-bright-purple">
            Signal Lost // Manifest Unreachable
          </p>
          <p className="font-body text-sm text-[#EAEAEA]/65">{errorMessage}</p>
          <button type="button" onClick={retry} className="btn-bracket btn-bracket--ghost cursor-target">
            <span className="btn-bracket-corner" />
            Retry
          </button>
        </div>
      ) : (
        <AsciiReveal loading={status === "loading"} preset="decode" duration="fast">
          {status === "loading" ? (
            <AsciiLedgerSkeleton rows={SKELETON_ROWS} label="Loading equipment manifest" />
          ) : (
            renderLedger()
          )}
        </AsciiReveal>
      )}

      <FloatingCursorPreview
        isVisible={Boolean(hoveredRow)}
        itemKey={hoveredRow?.key}
        title={hoveredRow?.item.title}
        indexLabel={hoveredRow && pad(hoveredRow.index + 1)}
        subtitle={hoveredRow?.item.specs || hoveredRow?.item.desc}
        meta={hoveredRow && categoriesOf(hoveredRow.item).join(" / ")}
        ctaLabel="OPTICAL CAPTURE"
        mediaUrl={hoveredRow?.imageUrl}
        renderFallback={
          hoveredRow ? () => <SchematicPlaceholder label={primaryCategoryOf(hoveredRow.item)} /> : undefined
        }
        pointerRef={pointerRef}
      />
    </section>
  );
}
