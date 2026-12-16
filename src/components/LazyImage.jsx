import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const SHIMMER_FRAMES = [
  "rgba(255,255,255,0.05)",
  "rgba(255,255,255,0.12)",
  "rgba(255,255,255,0.05)",
];

export const LazyImage = ({ src, alt, className = "", imgClassName = "" }) => {
  const reduceMotion = useReducedMotion();
  const [outcome, setOutcome] = useState({ src: null, status: "loading" });

  const status = !src ? "error" : outcome.src === src ? outcome.status : "loading";
  const isLoaded = status === "loaded";
  const hasFailed = status === "error";

  return (
    <div
      className={`relative w-full overflow-hidden bg-white/5 ${
        isLoaded ? "" : "min-h-[200px] md:min-h-[300px]"
      } ${className}`}
    >
      {status === "loading" && (
        <motion.div
          className="absolute inset-0 flex-center"
          style={{ backgroundColor: SHIMMER_FRAMES[0] }}
          animate={reduceMotion ? undefined : { backgroundColor: SHIMMER_FRAMES }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          aria-hidden="true"
        >
          {reduceMotion ? (
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#EAEAEA]/40">
              Loading
            </span>
          ) : (
            <div className="size-8 animate-spin rounded-full border-2 border-bright-purple border-t-transparent" />
          )}
        </motion.div>
      )}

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
