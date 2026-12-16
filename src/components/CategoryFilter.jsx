import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Search, X } from "lucide-react";

export default function CategoryFilter({
  categories = [],
  activeCategory,
  onSelect,
  counts,
  layoutId = "active-category-pill",
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Filter archive...",
  className = "",
  align = "center",
  archive = false,
}) {
  const reduceMotion = useReducedMotion();
  const hasSearch = typeof onSearchChange === "function";
  const isLeft = align === "left";
  const many = categories.length > 5;
  const filterLayout = archive
    ? "flex w-full items-center justify-between gap-4 sm:gap-8"
    : `flex w-full flex-col gap-3 ${isLeft ? "items-start lg:flex-row lg:items-center lg:justify-between" : "items-center"}`;
  const tabLayout = archive
    ? `filter-tabs min-w-0 items-center gap-x-5 overflow-x-auto xl:gap-x-6 ${many ? "filter-tabs--many" : ""}`
    : `flex min-w-0 flex-wrap items-center ${isLeft ? "justify-start" : "justify-center"} gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-2 backdrop-blur-2xl`;

  return (
    <div
      className={`${filterLayout} ${className}`}
      role="region"
      aria-label="Category filter"
    >
      {archive && (
        <label className={`filter-picker relative min-w-0 max-w-[46%] shrink-0 items-center gap-2 py-3 text-sm font-semibold text-bright-purple focus-within:outline-2 ${many ? "filter-picker--many" : ""}`}>
          <span className="truncate">{activeCategory === "All" ? `All (${counts?.All ?? 0})` : activeCategory}</span>
          <ChevronDown className="size-4 shrink-0" aria-hidden="true" />
          <select
            aria-label="Category"
            value={activeCategory}
            onChange={(event) => onSelect(event.target.value)}
            className="absolute inset-0 w-full cursor-pointer opacity-0"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>{cat} ({counts?.[cat] ?? 0})</option>
            ))}
          </select>
        </label>
      )}
      <div className={tabLayout}>
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          const count = counts && typeof counts[cat] === "number" ? counts[cat] : null;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelect(cat)}
              aria-pressed={isActive}
              className={`cursor-target relative font-sub-head font-semibold ${archive ? "shrink-0 whitespace-nowrap py-2.5 text-sm" : "rounded-full px-3.5 py-1.5 text-xs sm:text-sm uppercase tracking-[0.06em]"} active:scale-[0.97] transition-[color,transform] duration-200 ease-out ${
                isActive
                  ? "text-white"
                  : "text-[#EAEAEA]/65 hover:text-[#EAEAEA]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={reduceMotion ? undefined : layoutId}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 420, damping: 34 }
                  }
                  className={archive ? "absolute inset-x-0 bottom-0 h-px bg-bright-purple" : "absolute inset-0 rounded-full bg-bright-purple -z-10"}
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span>{cat}</span>
                {count !== null && (
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isActive ? (archive ? "text-bright-purple" : "text-white/85") : "text-[#EAEAEA]/40"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {hasSearch && (
        <div className={archive ? "relative w-56 min-w-0 sm:shrink-0" : `relative w-full ${isLeft ? "lg:max-w-sm lg:shrink-0" : "max-w-md"}`}>
          <Search
            className={`pointer-events-none absolute top-1/2 -translate-y-1/2 size-4 text-[#EAEAEA]/50 ${archive ? "start-0" : "start-3.5"}`}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery || ""}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className={`w-full py-2 font-body text-sm text-white focus:outline-none transition-[border-color] duration-200 ease-out ${
              archive
                ? "border-b border-white/20 bg-transparent ps-6 pe-6 placeholder:text-white/55 focus:border-bright-purple [&::-webkit-search-cancel-button]:hidden"
                : "rounded-full border border-white/15 bg-black/65 ps-10 pe-9 placeholder:text-white/35 backdrop-blur-xl focus:border-bright-purple/70"
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear filter query"
              className="absolute end-3 top-1/2 -translate-y-1/2 text-[#EAEAEA]/45 hover:text-[#EAEAEA] active:scale-[0.97] transition-[color,transform] duration-150 ease-out"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
