import { useMemo, useState } from "react";
import { AsciiMediaSkeleton } from "./AsciiSkeletons";

const seedFromSrc = (src) => {
  let hash = 0;
  for (const char of String(src ?? "")) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return (hash % 9973) + 1;
};

export const LazyImage = ({ src, alt, className = "", imgClassName = "" }) => {
  const [outcome, setOutcome] = useState({ src: null, status: "loading" });

  const status = !src ? "error" : outcome.src === src ? outcome.status : "loading";
  const seed = useMemo(() => seedFromSrc(src), [src]);
  const isLoaded = status === "loaded";
  const hasFailed = status === "error";

  return (
    <div
      className={`relative w-full overflow-hidden bg-white/5 ${
        isLoaded ? "" : "aspect-[4/3]"
      } ${className}`}
    >
      {status === "loading" && <AsciiMediaSkeleton seed={seed} />}

      {hasFailed ? (
        <div
          role="img"
          aria-label={alt ? `${alt} (image unavailable)` : "Image unavailable"}
          className="absolute inset-0 flex-center flex-col gap-2 border border-dashed border-white/15 p-4 text-center"
        >
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-bright-purple/80">
            Signal Lost // Image Unavailable
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          onLoad={() => setOutcome({ src, status: "loaded" })}
          onError={() => setOutcome({ src, status: "error" })}
          className={`block h-auto w-full transition-opacity duration-500 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${imgClassName}`}
        />
      )}
    </div>
  );
};
