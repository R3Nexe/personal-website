import { useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getSingularityAnchor } from "../lib/singularityGeometry";

const INTAKE_MS = 200;
const RELEASE_MS = 280;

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

// The veil covers the viewport independently. This keeps the rim thin and
// the travel distance proportional to the core, even on ultrawide screens.
function playPhase(veil, disc, pathname, entering) {
  const { x, y, radius } = getSingularityAnchor(pathname, window.innerWidth, window.innerHeight, {
    preferLiveCore: !entering,
  });
  const timing = {
    duration: entering ? RELEASE_MS : INTAKE_MS,
    direction: entering ? "reverse" : "normal",
    fill: entering ? "none" : "forwards",
  };
  const transform = (scale, angle) =>
    `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale}) rotate(${angle}deg)`;

  disc.style.width = disc.style.height = `${radius * 2}px`;
  disc.animate(
    [
      { transform: transform(1, entering ? 110 : 0), opacity: 0 },
      { offset: 0.24, opacity: 1 },
      { offset: 0.65, opacity: 0.85 },
      { transform: transform(3.6, 55), opacity: 0 },
    ],
    { ...timing, easing: "cubic-bezier(0.32, 0.08, 0.56, 0.78)" },
  );
  return veil.animate([{ opacity: 0 }, { opacity: 1 }], {
    ...timing,
    easing: "cubic-bezier(0.35, 0, 0.65, 1)",
  });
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
    if (!disc.animate) return;

    const cancelPhase = () => {
      for (const animation of [...disc.getAnimations(), ...veil.getAnimations()]) {
        animation.cancel();
      }
    };

    // Start revealing on the commit itself, before the new route paints.
    if (arriving.current && !prefersReducedMotion()) {
      playPhase(veil, disc, pathname, true);
    }
    arriving.current = false;

    let pending = null;
    const onClick = (event) => {
      if (!isPlainPrimaryClick(event) || prefersReducedMotion()) return;
      const url = transitionTargetFor(event, pathname);
      if (!url) return;
      event.preventDefault();

      // A second click during intake changes the destination without replaying it.
      const inFlight = pending !== null;
      pending = url.pathname + url.search + url.hash;
      if (inFlight) return;

      cancelPhase();
      const intake = playPhase(veil, disc, pathname, false);
      intake.onfinish = () => {
        arriving.current = true;
        navigate(pending);
      };
    };

    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("click", onClick, true);
      cancelPhase();
    };
  }, [key, pathname, navigate]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[80] overflow-hidden">
      <div ref={veilRef} className="absolute inset-0 bg-black opacity-0" />
      <div ref={discRef} className="transit-core absolute left-0 top-0 rounded-full bg-black opacity-0" />
    </div>
  );
}
