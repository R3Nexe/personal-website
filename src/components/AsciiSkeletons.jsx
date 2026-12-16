import {
  AsciiReveal as BaseAsciiReveal,
  AsciiSkeleton as BaseAsciiSkeleton,
} from "ascii-reveal";
import { useReducedMotion } from "framer-motion";

const FILTER_PILL_WIDTHS = [48, 64, 112, 96, 112];
const DEFAULT_GALLERY_HEIGHTS = [260, 340, 220, 300, 380, 240, 320, 280];
const MEDIA_GLYPH_ROWS = 48;
const FILTER_ROW_CLASS = "flex w-full flex-col items-start gap-3 lg:flex-row lg:items-center lg:justify-between";
const GLYPH_ROW_PX = 10;

export function AsciiReveal({ preset = "decode", duration = "fast", revealOnMount = true, ...props }) {
  const reduceMotion = useReducedMotion();
  return (
    <BaseAsciiReveal
      preset={preset}
      duration={duration}
      revealOnMount={revealOnMount && !reduceMotion}
      {...props}
    />
  );
}

export function AsciiSkeleton({ variant = "scan", animate = true, ...props }) {
  const reduceMotion = useReducedMotion();
  return <BaseAsciiSkeleton variant={variant} animate={animate && !reduceMotion} {...props} />;
}

function FilterBar({ withSearch }) {
  return (
    <>
      <div className="flex max-w-full items-center gap-1.5 overflow-hidden rounded-full border border-white/15 bg-black/70 px-2.5 py-2 text-[10px] lg:min-w-0">
        {FILTER_PILL_WIDTHS.map((width, index) => (
          <AsciiSkeleton
            key={index}
            variant="dither"
            rows={3}
            width={width}
            height={32}
            seed={index + 3}
            className="shrink-0"
            style={{ "--ars-radius": "9999px" }}
          />
        ))}
      </div>
      {withSearch && (
        <div className="w-full max-w-md overflow-hidden rounded-full border border-white/15 bg-black/65 text-[10px] lg:w-80 lg:shrink-0">
          <AsciiSkeleton
            variant="scan"
            rows={4}
            width="100%"
            height={36}
            seed={11}
            style={{ "--ars-radius": "9999px" }}
          />
        </div>
      )}
    </>
  );
}

function LedgerRows({ rows }) {
  return Array.from({ length: rows }, (_, index) => (
    <li
      key={index}
      className="flex w-full items-start gap-4 border-t border-white/10 py-5 text-sm last:border-b md:gap-8"
    >
      <AsciiSkeleton lines={1} widths={["1.5rem"]} seed={index + 1} className="w-6 shrink-0" />
      <AsciiSkeleton
        variant="braille"
        lines={2}
        widths={[index % 2 ? "58%" : "66%", index % 3 ? "33%" : "42%"]}
        seed={index + 21}
        className="min-w-0 flex-1 md:flex-[2]"
      />
      <AsciiSkeleton
        lines={2}
        widths={[index % 2 ? "70%" : "85%", "45%"]}
        seed={index + 61}
        className="hidden min-w-0 flex-1 md:block"
      />
      <AsciiSkeleton
        lines={1}
        widths={["5rem"]}
        seed={index + 41}
        className="hidden w-20 shrink-0 sm:block"
      />
    </li>
  ));
}

export function AsciiPageSkeleton({ label = "Loading page" }) {
  return (
    <div
      role="status"
      aria-label={label}
      className="relative min-h-screen w-full bg-black px-5 pb-28 pt-[max(5.5rem,10vh)] sm:px-8 lg:px-12 lg:pr-20"
    >
      <div className="flex w-full flex-col gap-10">
        <div className="flex flex-col gap-3">
          <AsciiSkeleton lines={1} widths={["9rem"]} className="text-[11px]" />
          <AsciiSkeleton
            variant="dither"
            rows={5}
            width="min(28rem, 80%)"
            height={56}
            className="text-sm"
          />
          <AsciiSkeleton lines={1} widths={["14rem"]} seed={7} className="text-[10px]" />
        </div>
        <div className={`${FILTER_ROW_CLASS} min-h-[104px] lg:min-h-[56px]`}>
          <FilterBar withSearch />
        </div>
        <ul className="flex flex-col">
          <LedgerRows rows={5} />
        </ul>
      </div>
    </div>
  );
}

export function AsciiFilterSkeleton({ withSearch = true, label = "Loading filters", className = "", archive = false }) {
  if (archive) {
    return (
      <div role="status" aria-label={label} className="flex h-11 items-center justify-between gap-8 text-xs">
        <AsciiSkeleton variant="dither" width="45%" height={18} seed={3} />
        <AsciiSkeleton variant="scan" width="min(38%, 14rem)" height={18} seed={11} />
      </div>
    );
  }
  return (
    <div
      role="status"
      aria-label={label}
      className={`${FILTER_ROW_CLASS} ${
        withSearch ? "min-h-[104px] lg:min-h-[56px]" : "min-h-[56px]"
      } ${className}`}
    >
      <FilterBar withSearch={withSearch} />
    </div>
  );
}

export function AsciiLedgerSkeleton({ rows = 6, label = "Loading entries", className = "" }) {
  return (
    <ul role="status" aria-label={label} className={`flex flex-col ${className}`}>
      <LedgerRows rows={rows} />
    </ul>
  );
}

export function AsciiToolsSkeleton({ count = 2, label = "Loading tools", className = "" }) {
  return (
    <ul role="status" aria-label={label} className={`grid gap-x-12 md:grid-cols-2 ${className}`}>
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="flex flex-col gap-3 border-t border-white/10 py-6 text-sm">
          <AsciiSkeleton lines={1} widths={["50%"]} seed={index + 1} />
          <AsciiSkeleton
            variant="braille"
            lines={2}
            widths={["83%", "66%"]}
            seed={index + 31}
          />
        </li>
      ))}
    </ul>
  );
}

export function AsciiGallerySkeleton({
  heights = DEFAULT_GALLERY_HEIGHTS,
  label = "Loading gallery",
  className = "w-full columns-1 gap-3 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5",
}) {
  return (
    <div role="status" aria-label={label} className={className}>
      {heights.map((height, index) => (
        <AsciiSkeleton
          key={index}
          variant={index % 2 ? "braille" : "dither"}
          rows={Math.round(height / GLYPH_ROW_PX)}
          width="100%"
          height={height}
          seed={index + 1}
          className="mb-3 break-inside-avoid text-[10px]"
        />
      ))}
    </div>
  );
}

export function AsciiMediaSkeleton({ className = "", seed = 1, label = "Loading image" }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={`absolute inset-0 overflow-hidden bg-black text-[10px] ${className}`}
    >
      <AsciiSkeleton
        variant="dither"
        rows={MEDIA_GLYPH_ROWS}
        width="100%"
        height="100%"
        seed={seed}
      />
    </div>
  );
}
