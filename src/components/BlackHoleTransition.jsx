import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { getCoverRadius, getSingularityAnchor } from "../lib/singularityGeometry";

const BASE_R = 120;
const EXPAND_MS = 260;
const SHRINK_MS = 300;
const COMMIT_FALLBACK_MS = 200;
const EXPAND_EASING = "cubic-bezier(0.32, 0.72, 0, 1)";
const SHRINK_EASING = "cubic-bezier(0.23, 1, 0.32, 1)";

const isNativeScrollRoute = (pathname) =>
  pathname.startsWith("/admin") || pathname.startsWith("/crm");

const discTransform = (x, y, radius) =>
  `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${radius / BASE_R})`;

const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const isPlainPrimaryClick = (e) =>
  !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

const transitionTargetFor = (e, from) => {
  const anchor = e.target?.closest?.("a[href]");
  if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) {
    return null;
  }

  let url;
  try {
    url = new URL(anchor.href, window.location.href);
  } catch {
    return null;
  }

  const isSameRoute = url.pathname === from && url.search === window.location.search;
  if (url.origin !== window.location.origin || isSameRoute) return null;
  if (isNativeScrollRoute(from) || isNativeScrollRoute(url.pathname)) return null;
  return url;
};

const settleScroll = (hash) => {
  const target = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
  if (target) {
    target.scrollIntoView({ behavior: "instant", block: "start" });
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
};

export default function BlackHoleTransition() {
  const navigate = useNavigate();
  const location = useLocation();
  const reduceMotion = useReducedMotion();

  const rootRef = useRef(null);
  const discRef = useRef(null);
  const navigateRef = useRef(navigate);
  const latestPath = useRef(location.pathname);
  const arrivedRef = useRef(null);
  const busyRef = useRef(false);

  navigateRef.current = navigate;
  latestPath.current = location.pathname;

  useLayoutEffect(() => {
    arrivedRef.current?.();
    arrivedRef.current = null;
  }, [location.key]);

  useEffect(() => {
    const onClick = async (e) => {
      if (!isPlainPrimaryClick(e)) return;

      const from = latestPath.current;
      const url = transitionTargetFor(e, from);
      if (!url || reduceMotion || prefersReducedMotion()) return;

      const root = rootRef.current;
      const disc = discRef.current;
      if (!root || !disc) return;

      e.preventDefault();
      e.stopPropagation();
      if (busyRef.current) return;
      busyRef.current = true;

      const width = window.innerWidth;
      const height = window.innerHeight;
      const origin = getSingularityAnchor(from, width, height, { preferLiveCore: true });
      const originCover = getCoverRadius(origin.x, origin.y, width, height);

      root.style.pointerEvents = "auto";
      disc.style.opacity = "1";

      try {
        await disc
          .animate(
            [
              { transform: discTransform(origin.x, origin.y, origin.radius) },
              { transform: discTransform(origin.x, origin.y, originCover) },
            ],
            { duration: EXPAND_MS, easing: EXPAND_EASING, fill: "forwards" }
          )
          .finished.catch(() => {});

        const landed = new Promise((resolve) => {
          arrivedRef.current = resolve;
          window.setTimeout(resolve, COMMIT_FALLBACK_MS);
        });
        navigateRef.current(url.pathname + url.search + url.hash);
        await landed;
        await nextFrame();
        settleScroll(url.hash);

        const destination = getSingularityAnchor(url.pathname, width, height);
        const destinationCover = getCoverRadius(destination.x, destination.y, width, height);

        disc.getAnimations().forEach((anim) => anim.cancel());
        await disc
          .animate(
            [
              { transform: discTransform(destination.x, destination.y, destinationCover), opacity: 1 },
              { opacity: 1, offset: 0.75 },
              { transform: discTransform(destination.x, destination.y, destination.radius), opacity: 0 },
            ],
            { duration: SHRINK_MS, easing: SHRINK_EASING, fill: "forwards" }
          )
          .finished.catch(() => {});
      } finally {
        disc.getAnimations().forEach((anim) => anim.cancel());
        disc.style.opacity = "0";
        root.style.pointerEvents = "none";
        busyRef.current = false;
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [reduceMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
    >
      <div
        ref={discRef}
        style={{
          width: BASE_R * 2,
          height: BASE_R * 2,
          opacity: 0,
          transform: discTransform(0, 0, 0),
          willChange: "transform, opacity",
        }}
        className="absolute left-0 top-0 rounded-full border border-bright-purple bg-black shadow-[0_0_28px_6px_rgba(154,112,245,0.45),inset_0_0_18px_rgba(154,112,245,0.32)]"
      />
    </div>
  );
}
