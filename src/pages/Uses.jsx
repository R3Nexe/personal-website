import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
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
          className="inline-flex shrink-0 items-center whitespace-nowrap border border-white/15 px-2 py-1 font-mono text-[11px] uppercase leading-4 tracking-[0.08em] text-white/70"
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

function EmptyOrbit() {
  return <img src={`${import.meta.env.BASE_URL}empty-orbit.svg`} alt="No photo available" className="size-full object-cover" />;
}

function GearMedia({ src, title }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) return <EmptyOrbit />;
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(src)) {
    return <video controls playsInline src={src} aria-label={title} onError={() => setFailed(true)} className="size-full object-contain" />;
  }
  return <img src={src} alt={title} onError={() => setFailed(true)} className="size-full object-contain" />;
}

function SpecRow({ item, index, imageUrl, isActive, isExpanded, onPointerEnter, onToggle, reduceMotion }) {
  return (
    <li
      onPointerEnter={onPointerEnter}
      className={`manifest-row group border-b border-white/10 ${isActive ? "bg-white/[0.025]" : ""}`}
    >
      <div className="flex items-start gap-2 md:items-center md:gap-5">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isExpanded}
          className="cursor-target grid min-w-0 flex-1 grid-cols-[1.25rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-6 text-start md:grid-cols-[2rem_minmax(0,1fr)_minmax(0,1.2fr)_1.25rem] md:gap-x-6 md:py-8 xl:gap-x-10"
        >
          <span className="font-mono text-xs tabular-nums text-white/40">{pad(index + 1)}</span>
          <span className="flex min-w-0 flex-col gap-1.5">
            <span className="font-sub-head text-lg font-semibold leading-snug text-white transition-colors duration-200 group-focus-within:text-bright-purple group-hover:text-bright-purple md:text-xl xl:text-2xl">
              {item.title}
            </span>
            {item.specs && (
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/55">
                {item.specs}
              </span>
            )}
          </span>
          <span className="col-span-2 col-start-2 row-start-2 font-body text-sm leading-relaxed text-white/65 md:col-span-1 md:col-start-auto md:row-start-auto">
            {item.desc}
          </span>
          <Plus
              aria-hidden="true"
              className={`col-start-3 row-start-1 size-4 text-white/55 transition-transform md:col-start-auto md:row-start-auto ${isExpanded ? "rotate-45" : ""}`}
          />
        </button>
        <span className={`mt-5 w-8 shrink-0 md:mt-0 ${item.link ? "" : "hidden md:block"}`}>
          {item.link && (
            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Inspect ${item.title}`}
              className="cursor-target block p-2 text-white/50 transition-colors hover:text-white"
            >
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          )}
        </span>
      </div>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            className="overflow-hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
          >
            <div className="flex flex-col items-start gap-5 pb-8 ps-8 md:ps-14 xl:ps-[4.5rem]">
              <div className="aspect-[8/5] w-full max-w-sm overflow-hidden bg-black">
                <GearMedia src={imageUrl} title={item.title} />
              </div>
              {categoriesOf(item).length > 0 && (
                <div className="flex w-full min-w-0 items-center gap-2 overflow-x-auto pb-1">
                  <CategoryBadges item={item} />
                </div>
              )}
              {item.link && <InspectLink link={item.link} />}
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

  const trackHover = (key, event) => {
    if (event.pointerType !== "mouse") return;
    pointerRef.current = { x: event.clientX, row: event.currentTarget };
    setHoveredKey(key);
  };

  const toggleExpanded = (key) => setExpandedKey((current) => (current === key ? null : key));

  const renderLedger = () =>
    rows.length === 0 ? (
      <p className="border-b border-white/10 px-3 py-10 font-mono text-[11px] uppercase tracking-[0.16em] text-[#EAEAEA]/50">
        No systems match this query
      </p>
    ) : (
      <div>
        {sections.map((section, sectionIndex) => (
          <div key={section.label ?? "flat"} className="mb-16 last:mb-0 md:mb-20">
            {section.label && (
              <h2 className="flex items-baseline justify-between gap-3 border-b border-white/15 pb-4 font-mono text-[11px] uppercase tracking-[0.16em]">
                <span className="tabular-nums text-bright-purple">
                  {pad(sectionIndex + 1)} // {section.label}
                </span>
                <span className="tabular-nums text-[#EAEAEA]/45">{pad(section.rows.length)} units</span>
              </h2>
            )}
            <ul onPointerLeave={() => setHoveredKey(null)}>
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
    <section className="archive-page">
      <PageHeader archive eyebrow="Equipment Manifest // Daily Drive" title="My Uses" />

      {status !== "error" && (
        <div className="archive-filters">
          {status === "loading" ? (
            <AsciiFilterSkeleton archive label="Loading manifest filters" />
          ) : (
            <CategoryFilter
              archive
              categories={categories}
              activeCategory={activeCategory}
              onSelect={setActiveCategory}
              counts={counts}
              layoutId="uses-category-pill"
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              searchPlaceholder="Search gear"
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
        isVisible={Boolean(hoveredRow) && hoveredKey !== expandedKey}
        itemKey={hoveredRow?.key}
        title={hoveredRow?.item.title}
        indexLabel={hoveredRow && pad(hoveredRow.index + 1)}
        mediaUrl={hoveredRow?.imageUrl}
        renderFallback={EmptyOrbit}
        pointerRef={pointerRef}
      />
    </section>
  );
}
