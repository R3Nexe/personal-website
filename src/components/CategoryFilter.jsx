import { motion, useReducedMotion } from "framer-motion";
import { Search, X } from "lucide-react";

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
}) {
  const reduceMotion = useReducedMotion();
  const hasSearch = typeof onSearchChange === "function";
  const isLeft = align === "left";

  return (
    <div
      className={`flex w-full flex-col gap-3 ${
        isLeft ? "items-start lg:flex-row lg:items-center lg:justify-between" : "items-center"
      } ${className}`}
      role="region"
      aria-label="Category filter"
    >
      <div className={`flex min-w-0 flex-wrap items-center ${isLeft ? "justify-start" : "justify-center"} gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-2 backdrop-blur-2xl`}>
        {categories.map((cat) => {
          const isActive = activeCategory === cat;
          const count = counts && typeof counts[cat] === "number" ? counts[cat] : null;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => onSelect(cat)}
              aria-pressed={isActive}
              className={`cursor-target relative rounded-full px-3.5 py-1.5 font-sub-head font-semibold text-xs sm:text-sm uppercase tracking-[0.06em] active:scale-[0.97] transition-[color,transform] duration-200 ease-out ${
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
                  className="absolute inset-0 rounded-full bg-bright-purple -z-10"
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
                <span>{cat}</span>
                {count !== null && (
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isActive ? "text-white/85" : "text-[#EAEAEA]/40"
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
        <div className={`relative w-full ${isLeft ? "lg:max-w-sm lg:shrink-0" : "max-w-md"}`}>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-[#EAEAEA]/40"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery || ""}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-full border border-white/15 bg-black/65 py-2 pl-10 pr-9 font-body text-sm text-[#EAEAEA] placeholder:text-[#EAEAEA]/35 backdrop-blur-xl focus:border-bright-purple/70 focus:outline-none transition-[border-color] duration-200 ease-out"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear filter query"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#EAEAEA]/45 hover:text-[#EAEAEA] active:scale-[0.97] transition-[color,transform] duration-150 ease-out"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
