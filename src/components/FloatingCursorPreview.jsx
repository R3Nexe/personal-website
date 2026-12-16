import { useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const VIDEO_URL = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;
const EASE_OUT = [0.23, 1, 0.32, 1];

const ROW_GAP_PX = 12;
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

// Follow the cursor horizontally while keeping the hovered row readable.
function previewPosition(x, row, width, height) {
  const maxX = Math.max(VIEWPORT_MARGIN_PX, window.innerWidth - width - RULER_CLEARANCE_PX);
  const maxY = Math.max(VIEWPORT_MARGIN_PX, window.innerHeight - height - VIEWPORT_MARGIN_PX);
  const { top, bottom } = row.getBoundingClientRect();
  const above = top - height - ROW_GAP_PX;
  const below = bottom + ROW_GAP_PX;
  const useAbove = above >= VIEWPORT_MARGIN_PX || (below > maxY && top > window.innerHeight - bottom);
  // Bias the preview toward the open middle of the page, away from the margins.
  const centerX = x * 0.6 + window.innerWidth * 0.2;
  return {
    x: clamp(centerX - width / 2, VIEWPORT_MARGIN_PX, maxX),
    y: clamp(useAbove ? above : below, VIEWPORT_MARGIN_PX, maxY),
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
    if (!isActive || !frame || !pointerRef.current) return undefined;

    const { row, x } = pointerRef.current;
    let pointerX = x;
    let position = previewPosition(pointerX, row, frame.offsetWidth, frame.offsetHeight);
    let tilt = 0;
    let frameId = 0;
    let lastTime = 0;

    const paint = () => {
      frame.style.transform = `translate3d(${position.x}px, ${position.y}px, 0) rotate(${tilt}deg)`;
    };

    const step = (time) => {
      const seconds = clamp((time - lastTime) / 1000, 0, MAX_FRAME_SECONDS);
      lastTime = time;
      const target = previewPosition(pointerX, row, frame.offsetWidth, frame.offsetHeight);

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
      pointerX = event.clientX;
      wake();
    };

    paint();
    window.addEventListener("pointermove", followPointer, { passive: true });
    window.addEventListener("resize", wake);
    window.addEventListener("scroll", wake, { passive: true });
    const resizeObserver = new ResizeObserver(wake);
    resizeObserver.observe(frame);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", followPointer);
      window.removeEventListener("resize", wake);
      window.removeEventListener("scroll", wake);
      resizeObserver.disconnect();
    };
  }, [isActive, itemKey, reduceMotion, pointerRef]);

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
      className="pointer-events-none fixed left-0 top-0 z-50 hidden w-[clamp(14rem,21vw,19rem)] will-change-transform lg:block"
    >
      <AnimatePresence>
        {isActive && (
          <motion.div
            key="preview-shell"
            className="relative border border-bright-purple/45 bg-black/95 backdrop-blur-xl"
            initial={shellMotion.hidden}
            animate={{ ...shellMotion.shown, transition: { duration: 0.18, delay: 0.1, ease: EASE_OUT } }}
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
                <div className="flex items-baseline gap-3 px-3 py-2.5">
                  {indexLabel && (
                    <span className="font-mono text-[10px] tabular-nums text-bright-purple">
                      {indexLabel}
                    </span>
                  )}
                  <p className="min-w-0 truncate font-sub-head text-sm text-white">{title}</p>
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
