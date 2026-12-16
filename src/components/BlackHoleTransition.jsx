import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getSingularityAnchor } from "../lib/singularityGeometry";

const EXPAND_MS = 300;
const HOLD_MS = 220;
const SHRINK_MS = 380;

const EXPAND_EASING = "cubic-bezier(0.32, 0.72, 0, 1)";
const SHRINK_EASING = "cubic-bezier(0.23, 1, 0.32, 1)";

const isNativeScrollRoute = (pathname) =>
  pathname.startsWith("/admin") || pathname.startsWith("/crm");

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

const getCoverRadius = (x, y, width, height) =>
  Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 1.08;

const discTransform = (x, y, scale, angle) =>
  `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${angle}deg)`;

function configureDisc(disc, pathname, preferLiveCore) {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const { x, y, radius } = getSingularityAnchor(pathname, width, height, { preferLiveCore });
  const coverRadius = Math.max(radius, getCoverRadius(x, y, width, height));
  const diameter = Math.ceil(coverRadius * 2);
  disc.style.width = `${diameter}px`;
  disc.style.height = `${diameter}px`;
  return { x, y, minScale: radius / coverRadius };
}

export default function BlackHoleTransition() {
  const navigate = useNavigate();
  const { pathname, key } = useLocation();
  const veilRef = useRef(null);
  const discRef = useRef(null);
  const arriving = useRef(false);

  useLayoutEffect(() => {
    const veil = veilRef.current;
    const disc = discRef.current;
    if (!disc?.animate || !veil) return undefined;

    let holdTimer = 0;

    const cancelAll = () => {
      if (holdTimer) {
        window.clearTimeout(holdTimer);
        holdTimer = 0;
      }
      for (const animation of [...disc.getAnimations(), ...veil.getAnimations()]) {
        animation.cancel();
      }
      disc.style.opacity = "0";
      veil.style.opacity = "0";
    };

    // Route just committed: keep screen pitch black for a brief beat, then shrink
    // the black hole from full-screen coverage back to its resting size.
    if (arriving.current && !prefersReducedMotion()) {
      arriving.current = false;
      veil.style.opacity = "1";
      disc.style.opacity = "0";

      holdTimer = window.setTimeout(() => {
        holdTimer = 0;
        const { x, y, minScale } = configureDisc(disc, pathname, false);
        disc.style.opacity = "1";
        veil.style.opacity = "0";

        const shrink = disc.animate(
          [
            { transform: discTransform(x, y, 1, 70), opacity: 1 },
            { offset: 0.85, opacity: 1 },
            { transform: discTransform(x, y, minScale, 0), opacity: 0 },
          ],
          { duration: SHRINK_MS, easing: SHRINK_EASING, fill: "forwards" },
        );
        shrink.onfinish = () => {
          shrink.cancel();
          disc.style.opacity = "0";
        };
      }, HOLD_MS);
    } else {
      arriving.current = false;
      veil.style.opacity = "0";
      disc.style.opacity = "0";
    }

    let pending = null;
    const onClick = (event) => {
      if (!isPlainPrimaryClick(event) || prefersReducedMotion()) return;
      const url = transitionTargetFor(event, pathname);
      if (!url) return;
      event.preventDefault();

      // A second click during expansion updates the destination without restarting.
      const inFlight = pending !== null;
      pending = url.pathname + url.search + url.hash;
      if (inFlight) return;

      cancelAll();
      const { x, y, minScale } = configureDisc(disc, pathname, true);
      disc.style.opacity = "1";

      const expand = disc.animate(
        [
          { transform: discTransform(x, y, minScale, 0), opacity: 1 },
          { transform: discTransform(x, y, 1, 70), opacity: 1 },
        ],
        { duration: EXPAND_MS, easing: EXPAND_EASING, fill: "forwards" },
      );

      expand.onfinish = () => {
        // Lock the viewport to solid black before swapping routes.
        veil.style.opacity = "1";
        arriving.current = true;
        navigate(pending);
      };
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      if (holdTimer) {
        window.clearTimeout(holdTimer);
        holdTimer = 0;
      }
      for (const animation of [...disc.getAnimations(), ...veil.getAnimations()]) {
        animation.cancel();
      }
      if (!arriving.current) {
        veil.style.opacity = "0";
        disc.style.opacity = "0";
      }
    };
  }, [key, pathname, navigate]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      <div ref={veilRef} className="absolute inset-0 bg-black opacity-0" />
      <div ref={discRef} className="transit-core absolute left-0 top-0 rounded-full bg-black opacity-0" />
    </div>
  );
}
