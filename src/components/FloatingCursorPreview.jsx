import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const VIDEO_URL = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;
const EASE_OUT = [0.23, 1, 0.32, 1];

const CURSOR_GAP_PX = 28;
const VIEWPORT_MARGIN_PX = 16;
const RULER_CLEARANCE_PX = 84;
const FOLLOW_RATE_PER_SECOND = 12;
const MAX_FRAME_SECONDS = 0.05;
const TILT_DEG_PER_PX = 0.12;
const MAX_TILT_DEG = 4.5;
const SETTLED_PX = 0.1;
const SETTLED_DEG = 0.01;

const subscribeToFinePointer = (onChange) => {
  const query = window.matchMedia(FINE_POINTER_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const readFinePointer = () => window.matchMedia(FINE_POINTER_QUERY).matches;
const readFinePointerOnServer = () => false;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const viewportCenter = () => ({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

function placeBesideCursor(pointer, width, height) {
  const maxX = Math.max(VIEWPORT_MARGIN_PX, window.innerWidth - width - RULER_CLEARANCE_PX);
  const maxY = Math.max(VIEWPORT_MARGIN_PX, window.innerHeight - height - VIEWPORT_MARGIN_PX);
  const rightOfCursor = pointer.x + CURSOR_GAP_PX;
  const x = rightOfCursor <= maxX ? rightOfCursor : pointer.x - CURSOR_GAP_PX - width;
  return {
    x: clamp(x, VIEWPORT_MARGIN_PX, maxX),
    y: clamp(pointer.y - height / 2, VIEWPORT_MARGIN_PX, maxY),
  };
}

function PreviewMedia({ url, alt, reduceMotion, renderFallback }) {
  const [failedUrl, setFailedUrl] = useState(null);

  if (!url || url === failedUrl) return renderFallback ? renderFallback() : null;

  const markFailed = () => setFailedUrl(url);
  return VIDEO_URL.test(url) ? (
    <video
      key={url}
      src={url}
      autoPlay={!reduceMotion}
      loop
      muted
      playsInline
      preload="metadata"
      onError={markFailed}
      className="size-full object-cover"
    />
  ) : (
    <img
      key={url}
      src={url}
      alt={alt}
      decoding="async"
      onError={markFailed}
      className="size-full object-cover"
    />
  );
}

export default function FloatingCursorPreview({
  isVisible,
  itemKey,
  title,
  indexLabel,
  subtitle,
  meta,
  ctaLabel,
  mediaUrl,
  mediaAlt,
  renderFallback,
  pointerRef,
}) {
  const reduceMotion = useReducedMotion();
  const hasFinePointer = useSyncExternalStore(
    subscribeToFinePointer,
    readFinePointer,
    readFinePointerOnServer,
  );
  const frameRef = useRef(null);
  const isActive = Boolean(isVisible && hasFinePointer);

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!isActive || !frame) return undefined;

    let pointer = pointerRef.current ?? viewportCenter();
    let position = placeBesideCursor(pointer, frame.offsetWidth, frame.offsetHeight);
    let tilt = 0;
    let frameId = 0;
    let lastTime = 0;

    const paint = () => {
      frame.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) rotate(${tilt}deg)`;
    };

    const step = (time) => {
      const seconds = clamp((time - lastTime) / 1000, 0, MAX_FRAME_SECONDS);
      lastTime = time;
      const target = placeBesideCursor(pointer, frame.offsetWidth, frame.offsetHeight);

      if (reduceMotion) {
        position = target;
        paint();
        frameId = 0;
        return;
      }

      const follow = 1 - Math.exp(-seconds * FOLLOW_RATE_PER_SECOND);
      const nextX = position.x + (target.x - position.x) * follow;
      const nextY = position.y + (target.y - position.y) * follow;
      const pxPerFrame = seconds > 0 ? (nextX - position.x) / (seconds * 60) : 0;
      const targetTilt = clamp(pxPerFrame * TILT_DEG_PER_PX, -MAX_TILT_DEG, MAX_TILT_DEG);
      tilt += (targetTilt - tilt) * follow;
      position = { x: nextX, y: nextY };
      paint();

      const isSettled =
        Math.abs(target.x - nextX) < SETTLED_PX &&
        Math.abs(target.y - nextY) < SETTLED_PX &&
        Math.abs(tilt) < SETTLED_DEG;
      frameId = isSettled ? 0 : requestAnimationFrame(step);
    };

    const wake = () => {
      if (frameId) return;
      lastTime = performance.now();
      frameId = requestAnimationFrame(step);
    };

    const followPointer = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      wake();
    };

    paint();
    window.addEventListener("pointermove", followPointer, { passive: true });
    window.addEventListener("resize", wake);
    const resizeObserver = new ResizeObserver(wake);
    resizeObserver.observe(frame);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", followPointer);
      window.removeEventListener("resize", wake);
      resizeObserver.disconnect();
    };
  }, [isActive, reduceMotion, pointerRef]);

  if (!hasFinePointer) return null;

  const shellMotion = reduceMotion
    ? { hidden: { opacity: 0 }, shown: { opacity: 1 } }
    : { hidden: { opacity: 0, scale: 0.94 }, shown: { opacity: 1, scale: 1 } };
  const swapMotion = reduceMotion
    ? { enter: { opacity: 0 }, shown: { opacity: 1 }, exit: { opacity: 0 } }
    : { enter: { opacity: 0, y: 6 }, shown: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 } };

  return createPortal(
    <div
      ref={frameRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-50 hidden w-[330px] origin-left will-change-transform lg:block xl:w-[390px]"
    >
      <AnimatePresence>
        {isActive && (
          <motion.div
            key="preview-shell"
            className="relative border border-bright-purple/45 bg-black/95 backdrop-blur-xl"
            initial={shellMotion.hidden}
            animate={{ ...shellMotion.shown, transition: { duration: 0.22, ease: EASE_OUT } }}
            exit={{ ...shellMotion.hidden, transition: { duration: 0.13, ease: EASE_OUT } }}
          >
            <span className="card-target card-target--tl z-10" />
            <span className="card-target card-target--br z-10" />
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={itemKey}
                initial={swapMotion.enter}
                animate={{ ...swapMotion.shown, transition: { duration: 0.18, ease: EASE_OUT } }}
                exit={{ ...swapMotion.exit, transition: { duration: 0.1, ease: EASE_OUT } }}
              >
                <div className="relative aspect-[16/10] overflow-hidden border-b border-white/10 bg-black">
                  <PreviewMedia
                    url={mediaUrl}
                    alt={mediaAlt ?? title}
                    reduceMotion={reduceMotion}
                    renderFallback={renderFallback}
                  />
                </div>
                <div className="flex flex-col gap-2 px-4 py-3.5">
                  <div className="flex items-baseline gap-3">
                    {indexLabel && (
                      <span className="font-mono text-[11px] tabular-nums text-bright-purple">
                        {indexLabel}
                      </span>
                    )}
                    <p className="min-w-0 truncate font-head text-base text-white">{title}</p>
                  </div>
                  {subtitle && (
                    <div className="line-clamp-2 font-body text-xs leading-relaxed text-white/65">
                      {subtitle}
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-2.5 font-mono text-[10px] uppercase tracking-[0.16em] tabular-nums">
                    <span className="min-w-0 truncate text-white/55">{meta}</span>
                    {ctaLabel && <span className="shrink-0 text-bright-purple">{ctaLabel}</span>}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  );
}
