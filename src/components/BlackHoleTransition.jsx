import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useReducedMotion } from "framer-motion";

const ROUTE_LABELS = {
  "/": "HORIZON",
  "/projects": "MISSIONS",
  "/tools": "UTILITIES",
  "/uses": "MANIFEST",
  "/gallery": "ARCHIVE",
};

const routeLabelFor = (pathname) => ROUTE_LABELS[pathname] || "SECTOR";

const nextFrame = () =>
  new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve))
  );

export default function BlackHoleTransition() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();

  const rootRef = useRef(null);
  const discRef = useRef(null);
  const ringRef = useRef(null);
  const readoutRef = useRef(null);

  const latestPath = useRef(pathname);
  latestPath.current = pathname;

  const arrivedRef = useRef(null);
  const busyRef = useRef(false);
  const [sectorLabel, setSectorLabel] = useState("HORIZON");

  useEffect(() => {
    arrivedRef.current?.();
    arrivedRef.current = null;
  }, [pathname]);

  useEffect(() => {
    const onClick = async (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const anchor = e.target?.closest?.("a[href]");
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) {
        return;
      }

      let url;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      const from = latestPath.current;
      if (url.origin !== window.location.origin || url.pathname === from) return;
      if (
        from.startsWith("/admin") ||
        from.startsWith("/crm") ||
        url.pathname.startsWith("/admin") ||
        url.pathname.startsWith("/crm")
      ) {
        return;
      }

      if (
        reduceMotion ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        return;
      }

      const root = rootRef.current;
      const disc = discRef.current;
      const ring = ringRef.current;
      const readout = readoutRef.current;
      if (!root || !disc || !ring || !readout) return;

      e.preventDefault();
      e.stopPropagation();

      if (busyRef.current) return;
      busyRef.current = true;

      let px = e.clientX;
      let py = e.clientY;
      if (!px && !py) {
        const rect = anchor.getBoundingClientRect();
        px = rect.left + rect.width / 2 || window.innerWidth / 2;
        py = rect.top + rect.height / 2 || window.innerHeight / 2;
      }
      const ox = `${((px / window.innerWidth) * 100).toFixed(2)}%`;
      const oy = `${((py / window.innerHeight) * 100).toFixed(2)}%`;

      setSectorLabel(routeLabelFor(url.pathname));
      root.style.pointerEvents = "auto";
      ring.style.left = ox;
      ring.style.top = oy;

      try {
        const discCover = disc.animate(
          [
            { clipPath: `circle(0% at ${ox} ${oy})`, opacity: 1 },
            { clipPath: `circle(155% at ${ox} ${oy})`, opacity: 1 },
          ],
          { duration: 310, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" }
        ).finished;

        const ringCover = ring.animate(
          [
            { transform: "translate(-50%, -50%) scale(0.15)", opacity: 0.95 },
            { transform: "translate(-50%, -50%) scale(3.1)", opacity: 0 },
          ],
          { duration: 340, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }
        ).finished;

        const readoutIn = readout.animate(
          [
            { opacity: 0, transform: "scale(0.95)" },
            { opacity: 1, transform: "scale(1)" },
          ],
          { duration: 220, delay: 90, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }
        ).finished;

        await Promise.all([discCover, ringCover, readoutIn]).catch(() => {});

        const landed = new Promise((resolve) => {
          arrivedRef.current = resolve;
          window.setTimeout(resolve, 2500);
        });

        navigate(url.pathname + url.search + url.hash);
        await landed;
        await nextFrame();

        ring.style.left = "50%";
        ring.style.top = "50%";

        const readoutOut = readout.animate(
          [
            { opacity: 1, transform: "scale(1)" },
            { opacity: 0, transform: "scale(1.04)" },
          ],
          { duration: 150, easing: "ease-out", fill: "forwards" }
        ).finished;

        const ringReveal = ring.animate(
          [
            { transform: "translate(-50%, -50%) scale(2.1)", opacity: 0 },
            { transform: "translate(-50%, -50%) scale(0.2)", opacity: 0.85 },
            { transform: "translate(-50%, -50%) scale(0.05)", opacity: 0 },
          ],
          { duration: 360, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }
        ).finished;

        const discReveal = disc.animate(
          [
            { clipPath: "circle(155% at 50% 50%)", opacity: 1 },
            { clipPath: "circle(0% at 50% 50%)", opacity: 1 },
          ],
          { duration: 360, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }
        ).finished;

        await Promise.all([readoutOut, ringReveal, discReveal]).catch(() => {});
      } finally {
        [disc, ring, readout].forEach((node) => {
          node.getAnimations().forEach((anim) => anim.cancel());
        });
        disc.style.clipPath = "circle(0% at 50% 50%)";
        disc.style.opacity = "0";
        ring.style.opacity = "0";
        readout.style.opacity = "0";
        root.style.pointerEvents = "none";
        busyRef.current = false;
      }
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [navigate, reduceMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[80] overflow-hidden"
    >
      {/* Pure-black Event Horizon collapse disc */}
      <div
        ref={discRef}
        style={{ clipPath: "circle(0% at 50% 50%)", opacity: 0 }}
        className="absolute inset-0 bg-black"
      />

      {/* Luminous Nebula Purple Photon Ring shockwave */}
      <div
        ref={ringRef}
        style={{ left: "50%", top: "50%", opacity: 0, transform: "translate(-50%, -50%)" }}
        className="absolute size-[52vmax] rounded-full border border-bright-purple/80 shadow-[0_0_60px_10px_rgba(154,112,245,0.42),inset_0_0_32px_rgba(154,112,245,0.28)]"
      />

      {/* Centered transit sector telemetry */}
      <div
        ref={readoutRef}
        style={{ opacity: 0 }}
        className="absolute inset-0 flex flex-col items-center justify-center gap-3"
      >
        <span className="size-10 rounded-full border border-bright-purple bg-black shadow-[0_0_24px_rgba(154,112,245,0.65)]" />
        <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#EAEAEA]/85">
          TRANSIT <span className="text-bright-purple">//</span> {sectorLabel}
        </span>
      </div>
    </div>
  );
}
