import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ImageIcon } from "lucide-react";
import CategoryFilter from "../components/CategoryFilter";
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
const FINE_POINTER = "[@media(hover:hover)_and_(pointer:fine)]";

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

function PreviewViewport({ item, imageUrl, hasImageFailed, onImageError, reduceMotion }) {
  const showPhoto = imageUrl && !hasImageFailed;
  return (
    <div className="relative aspect-[4/3] overflow-hidden border border-white/10 bg-black">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={rowKeyOf(item)}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
          transition={{ duration: 0.2, ease: EASE_OUT }}
        >
          {showPhoto ? (
            <img
              src={imageUrl}
              alt={item.title}
              onError={() => onImageError(imageUrl)}
              className="size-full object-cover"
            />
          ) : (
            <SchematicPlaceholder label={primaryCategoryOf(item)} />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function PreviewBay({ item, imageUrl, hasImageFailed, onImageError, reduceMotion }) {
  return (
    <aside
      aria-label="Equipment preview"
      className="relative hidden min-h-[33rem] flex-col justify-between border border-white/10 bg-[#0c0c10]/70 p-5 backdrop-blur-xl lg:sticky lg:top-28 lg:col-span-4 lg:flex lg:self-start"
    >
      <span className="card-target card-target--tl" aria-hidden="true" />
      <span className="card-target card-target--br" aria-hidden="true" />

      <div>
        <div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/50">
          <span>Preview Bay // {primaryCategoryOf(item)}</span>
          <span className="flex items-center gap-1.5 text-green">
            <span className="size-1.5 rounded-full bg-green" aria-hidden="true" />
            Live
          </span>
        </div>

        <PreviewViewport
          item={item}
          imageUrl={imageUrl}
          hasImageFailed={hasImageFailed}
          onImageError={onImageError}
          reduceMotion={reduceMotion}
        />

        <div className="mt-5 flex flex-col gap-3" aria-live="polite">
          <h2 className="font-sub-head text-xl font-semibold text-[#EAEAEA]">{item.title}</h2>
          {item.specs && (
            <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-bright-purple/90">{item.specs}</p>
          )}
          {item.desc && (
            <p className="line-clamp-4 font-body text-sm leading-relaxed text-[#EAEAEA]/70">{item.desc}</p>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          <CategoryBadges item={item} />
        </div>
        {item.link && (
          <div>
            <InspectLink link={item.link} />
          </div>
        )}
      </div>
    </aside>
  );
}

function SpecRow({ item, index, imageUrl, isActive, isExpanded, onActivate, onToggle, reduceMotion }) {
  return (
    <li className="group">
      <button
        type="button"
        onMouseEnter={onActivate}
        onFocus={onActivate}
        onClick={onToggle}
        aria-expanded={isExpanded}
        className={`manifest-row cursor-target flex w-full items-start gap-4 border-b border-white/10 px-3 py-4 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-bright-purple ${
          isActive ? "bg-white/[0.03] lg:border-b-bright-purple/40" : ""
        }`}
      >
        <span
          className={`pt-1 font-mono text-xs tabular-nums transition-colors duration-200 ease-out ${
            isActive ? "text-bright-purple" : "text-[#EAEAEA]/35"
          }`}
        >
          {pad(index + 1)}
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span
              className={`font-sub-head text-lg font-semibold text-[#EAEAEA] transition-[transform,color] duration-200 ease-out group-focus-within:text-bright-purple ${FINE_POINTER}:group-hover:translate-x-1 ${FINE_POINTER}:group-hover:text-bright-purple`}
            >
              {item.title}
            </span>
            {item.specs && (
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#EAEAEA]/50">
                {item.specs}
              </span>
            )}
          </span>
          {item.desc && (
            <span className="font-body text-sm leading-relaxed text-[#EAEAEA]/65">{item.desc}</span>
          )}
          <span className="flex flex-wrap gap-1.5 pt-0.5">
            <CategoryBadges item={item} />
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2 pt-1 text-[#EAEAEA]/45">
          {item.img && <ImageIcon className="size-3.5" aria-label="Has image" />}
          {item.link && <ArrowUpRight className="size-4" aria-label="Has external link" />}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            className="overflow-hidden border-b border-white/10 bg-white/[0.02] lg:hidden"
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

const FILTER_SKELETON_PILLS = ["w-12", "w-24", "w-24", "w-20", "w-28"];

function FilterSkeleton() {
  return (
    <div aria-hidden="true" className="flex w-full flex-col items-center gap-3">
      <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-2">
        {FILTER_SKELETON_PILLS.map((width, index) => (
          <span key={index} className={`h-8 rounded-full bg-white/10 motion-safe:animate-pulse ${width}`} />
        ))}
      </div>
      <div className="h-[38px] w-full max-w-md rounded-full border border-white/15 bg-black/65 motion-safe:animate-pulse" />
    </div>
  );
}

function LedgerSkeleton() {
  return (
    <div aria-hidden="true">
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} className="flex gap-4 border-b border-white/10 px-3 py-4 motion-safe:animate-pulse">
          <div className="h-4 w-6 bg-white/10" />
          <div className="flex flex-1 flex-col gap-2">
            <div className="h-5 w-1/3 bg-white/10" />
            <div className="h-3 w-4/5 bg-white/[0.06]" />
          </div>
        </div>
      ))}
    </div>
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
  const [failedImageUrls, setFailedImageUrls] = useState(() => new Set());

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

  const activeRow = useMemo(
    () => rows.find((row) => row.key === hoveredKey) ?? rows.find((row) => row.imageUrl) ?? rows[0],
    [rows, hoveredKey],
  );

  const markImageFailed = (url) =>
    setFailedImageUrls((previous) => new Set(previous).add(url));

  const toggleExpanded = (key) => setExpandedKey((current) => (current === key ? null : key));

  return (
    <section className="z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col items-stretch px-4 pb-24 sm:px-6">
      <div className="p-2 sm:p-6">
        <PageHeader
          eyebrow="Equipment Manifest // Daily Drive"
          title="My Uses"
          meta={status === "loading" ? "SCANNING MANIFEST" : `${tools.length} INDEXED SYSTEMS`}
        />

        {status !== "error" && (
          <div className="mb-10 flex min-h-[104px] justify-center">
            {status === "loading" ? (
              <FilterSkeleton />
            ) : (
              <CategoryFilter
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
      </div>

      {status === "error" && (
        <div
          role="alert"
          className="mx-auto flex max-w-lg flex-col items-center gap-4 border border-white/10 bg-[#0c0c10]/70 p-8 text-center"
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
      )}

      {status === "loading" && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LedgerSkeleton />
          </div>
          <div
            aria-hidden="true"
            className="hidden min-h-[33rem] border border-white/10 bg-white/[0.02] motion-safe:animate-pulse lg:col-span-4 lg:block"
          />
        </div>
      )}

      {status === "ready" && (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            {rows.length === 0 ? (
              <p className="border-b border-white/10 px-3 py-10 text-center font-mono text-[11px] uppercase tracking-[0.16em] text-[#EAEAEA]/50">
                No systems match this query
              </p>
            ) : (
              sections.map((section, sectionIndex) => (
                <div key={section.label ?? "flat"} className="mb-8 last:mb-0">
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
                        isActive={activeRow?.key === row.key}
                        isExpanded={expandedKey === row.key}
                        onActivate={() => setHoveredKey(row.key)}
                        onToggle={() => toggleExpanded(row.key)}
                        reduceMotion={reduceMotion}
                      />
                    ))}
                  </ul>
                </div>
              ))
            )}
          </div>

          {activeRow && (
            <PreviewBay
              item={activeRow.item}
              imageUrl={activeRow.imageUrl}
              hasImageFailed={failedImageUrls.has(activeRow.imageUrl)}
              onImageError={markImageFailed}
              reduceMotion={reduceMotion}
            />
          )}
        </div>
      )}
    </section>
  );
}
