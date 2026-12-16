import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const pad = (value) => String(value).padStart(2, "0");

const controlClass =
  "cursor-target flex-center size-11 rounded-full border border-white/15 bg-black/60 text-[#EAEAEA]/80 backdrop-blur-xl active:scale-[0.97] transition-[color,background-color,border-color,transform] duration-200 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bright-purple [@media(hover:hover)_and_(pointer:fine)]:hover:border-bright-purple/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-white";

export default function GalleryLightbox({ items, index, onClose, onIndexChange }) {
  const reduceMotion = useReducedMotion();
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const [failedSrc, setFailedSrc] = useState(null);

  const count = items.length;
  const item = items[index];
  const hasMultiple = count > 1;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);

  useEffect(() => {
    const step = (delta) => onIndexChange((index + delta + count) % count);

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowLeft" && hasMultiple) {
        event.preventDefault();
        step(-1);
      } else if (event.key === "ArrowRight" && hasMultiple) {
        event.preventDefault();
        step(1);
      } else if (event.key === "Tab") {
        const focusable = dialogRef.current?.querySelectorAll("button:not([disabled])");
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [index, count, hasMultiple, onClose, onIndexChange]);

  if (!item) return null;

  const hasFailed = failedSrc === item.publicUrl;
  const primaryCategory = Array.isArray(item.categories) ? item.categories[0] : null;

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title || "Gallery image"}, ${index + 1} of ${count}`}
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/90 px-4 py-16 backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
    >
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />

      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
        <span className="font-mono text-xs uppercase tracking-[0.16em] text-[#EAEAEA]/70">
          {pad(index + 1)} / {pad(count)}
        </span>
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          className={`${controlClass} pointer-events-auto`}
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <motion.figure
        key={item.publicUrl}
        className="pointer-events-none relative flex max-w-[90vw] flex-col items-center gap-4"
        initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
      >
        {hasFailed ? (
          <div className="flex-center h-[40vh] w-[min(90vw,32rem)] border border-dashed border-white/15 p-4 text-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-bright-purple/80">
              Signal Lost // Image Unavailable
            </span>
          </div>
        ) : (
          <img
            src={item.publicUrl}
            alt={item.title || "Gallery image"}
            onError={() => setFailedSrc(item.publicUrl)}
            className="pointer-events-auto max-h-[76vh] max-w-[90vw] object-contain"
          />
        )}

        <figcaption className="pointer-events-auto flex max-w-xl flex-col items-center gap-1.5 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            {item.title && (
              <span className="font-sub-head text-base font-semibold text-[#EAEAEA]">
                {item.title}
              </span>
            )}
            {primaryCategory && (
              <span className="border-l border-bright-purple bg-black/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-bright-purple/90">
                {primaryCategory}
              </span>
            )}
          </div>
          {item.desc && (
            <p className="font-body text-sm leading-relaxed text-[#EAEAEA]/65">{item.desc}</p>
          )}
        </figcaption>
      </motion.figure>

      {hasMultiple && (
        <>
          <button
            type="button"
            onClick={() => onIndexChange((index - 1 + count) % count)}
            aria-label="Previous image"
            className={`${controlClass} absolute left-3 top-1/2 -translate-y-1/2 sm:left-6`}
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onIndexChange((index + 1) % count)}
            aria-label="Next image"
            className={`${controlClass} absolute right-3 top-1/2 -translate-y-1/2 sm:right-6`}
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </>
      )}
    </motion.div>
  );
}
