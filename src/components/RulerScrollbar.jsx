import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useLocation } from "react-router-dom";
import { useReducedMotion } from "framer-motion";

const HOME_SECTIONS = [
  { id: "hero", num: "00", label: "HORIZON", shortLabel: "HORIZON", isLandmark: true },
  { id: "about-manifesto", num: "01", label: "DOSSIER", shortLabel: "DOSSIER", isLandmark: true },
  { id: "about-stack", num: "02", label: "SINGULARITY", shortLabel: "SPIRAL", isLandmark: true },
  { id: "about-trajectory", num: "03", label: "TRAJECTORY", shortLabel: "LOG", isLandmark: true },
];

const TICK_COUNT = 101;
const PAD = 24;

const Ticks = memo(function Ticks({ isHovered, mouseY, usableH, reduceMotion }) {
  return (
    <>
      {Array.from({ length: TICK_COUNT }).map((_, i) => {
        const isMilestone = i % 10 === 0;
        const isMid = i % 5 === 0 && !isMilestone;
        const topPct = (i / (TICK_COUNT - 1)) * 100;
        const isTickVisible = isHovered ? true : isMilestone;

        let waveScale = 1;
        let waveBright = false;
        if (!reduceMotion && mouseY !== null) {
          const tickPixelY = (topPct / 100) * usableH + PAD;
          const dist = Math.abs(mouseY - tickPixelY);
          if (dist < 60) {
            const factor = 1 - dist / 60;
            waveScale = 1 + 0.6 * (factor * factor);
            waveBright = true;
          }
        }

        const lineClass = isMilestone
          ? waveBright
            ? "w-4 h-[1.5px] bg-bright-purple"
            : isHovered
            ? "w-3.5 h-px bg-white/40"
            : "w-2.5 h-px bg-white/20"
          : isMid
          ? waveBright
            ? "w-3 h-[1.5px] bg-bright-purple/75"
            : "w-2 h-px bg-white/25"
          : waveBright
          ? "w-2 h-[1.5px] bg-bright-purple/60"
          : "w-1.5 h-px bg-white/15";

        return (
          <div
            key={i}
            style={{ top: `${topPct}%` }}
            className={`absolute inset-x-0 -translate-y-1/2 flex items-center justify-end transition-opacity duration-200 ease-out ${
              isTickVisible ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          >
            {(isMilestone || (isHovered && isMid)) && (
              <span
                className={`absolute right-6 font-mono text-[11px] tracking-wider tabular-nums transition-colors duration-150 ease-out ${
                  waveBright
                    ? "text-bright-purple font-semibold"
                    : isHovered
                    ? "text-[#EAEAEA]/60"
                    : "text-[#EAEAEA]/30"
                }`}
              >
                {i}
              </span>
            )}
            <span
              style={{ transform: `scaleX(${waveScale})`, transformOrigin: "right center" }}
              className={`block transition-transform duration-100 ease-out ${lineClass}`}
            />
          </div>
        );
      })}
    </>
  );
});

export default function RulerScrollbar() {
  const { pathname } = useLocation();
  const reduceMotion = useReducedMotion();
  const railRef = useRef(null);
  const markerRef = useRef(null);
  const percentRef = useRef(null);
  const lenisRef = useRef(null);

  useLayoutEffect(() => {
    if (pathname !== "/uses" && pathname !== "/tools") return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      lenisRef.current?.destroy();
      lenisRef.current = motion.matches ? null : new Lenis({
        autoRaf: true,
        lerp: 0.13,
        prevent: () => document.body.style.overflow === "hidden",
      });
    };
    sync();
    motion.addEventListener("change", sync);
    return () => {
      motion.removeEventListener("change", sync);
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };
  }, [pathname]);
  const scrollAnimRef = useRef(0);
  const leaveTimerRef = useRef(undefined);

  const [winHeight, setWinHeight] = useState(() =>
    typeof window !== "undefined" ? window.innerHeight : 900
  );
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [mouseY, setMouseY] = useState(null);
  const [hoverPct, setHoverPct] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState("hero");
  const [sectionPcts, setSectionPcts] = useState({});

  const metrics = useRef({ tops: {}, docH: 1, markerPx: -1, pct: -1 });
  const isHome = pathname === "/";

  const smoothScrollTo = useCallback(
    (targetY, durationSec = 0.85) => {
      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
        scrollAnimRef.current = 0;
      }

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { immediate: durationSec <= 0.15, duration: durationSec });
        return;
      }
      if (reduceMotion || durationSec <= 0.15) {
        window.scrollTo({ top: targetY, behavior: "instant" });
        return;
      }

      const startY = window.scrollY;
      const diff = targetY - startY;
      if (Math.abs(diff) < 1) return;

      const durationMs = durationSec * 1000;
      const startTime = performance.now();

      const step = (now) => {
        const t = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        window.scrollTo({ top: startY + diff * eased, behavior: "instant" });
        if (t < 1) {
          scrollAnimRef.current = requestAnimationFrame(step);
        } else {
          scrollAnimRef.current = 0;
        }
      };

      scrollAnimRef.current = requestAnimationFrame(step);
    },
    [reduceMotion]
  );

  const updateSectionPositions = useCallback(() => {
    if (typeof window === "undefined") return;
    const vh = window.innerHeight;
    setWinHeight(vh);
    const docH = Math.max(1, document.documentElement.scrollHeight - vh);
    const pcts = {};
    const tops = {};

    if (isHome) {
      for (const sec of HOME_SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          tops[sec.id] = top;
          pcts[sec.id] = Math.min(1, Math.max(0, top / docH));
        }
      }
    }

    metrics.current.tops = tops;
    metrics.current.docH = docH;
    setSectionPcts(pcts);
  }, [isHome]);

  const handleScroll = useCallback(() => {
    if (typeof window === "undefined") return;
    const m = metrics.current;
    const scrollY = window.scrollY;
    const vh = window.innerHeight;
    const progress = Math.min(1, Math.max(0, scrollY / m.docH));

    const usableH = Math.max(1, vh - 80 - PAD * 2);
    const markerPx = Math.round(PAD + progress * usableH);
    const pct = Math.round(progress * 100);

    if (markerPx !== m.markerPx) {
      m.markerPx = markerPx;
      markerRef.current.style.transform = `translate3d(0, ${markerPx}px, 0)`;
      if (isHome) setScrollProgress(progress);
    }
    if (pct !== m.pct) {
      m.pct = pct;
      railRef.current.setAttribute("aria-valuenow", String(pct));
      percentRef.current.textContent = String(pct).padStart(3, "0") + "%";
    }

    if (isHome) {
      let currentActive = HOME_SECTIONS[0].id;
      for (const sec of HOME_SECTIONS) {
        const top = m.tops[sec.id];
        if (top !== undefined && top - scrollY <= vh * 0.45) {
          currentActive = sec.id;
        }
      }
      setActiveSectionId(currentActive);
    }
  }, [isHome]);

  useEffect(() => {
    updateSectionPositions();
    handleScroll();

    const onResize = () => {
      updateSectionPositions();
      handleScroll();
    };

    const cancelOnWheelOrTouch = () => {
      if (scrollAnimRef.current) {
        cancelAnimationFrame(scrollAnimRef.current);
        scrollAnimRef.current = 0;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", onResize);
    window.addEventListener("wheel", cancelOnWheelOrTouch, { passive: true });
    window.addEventListener("touchstart", cancelOnWheelOrTouch, { passive: true });

    const observer = new ResizeObserver(onResize);
    observer.observe(document.body);

    const t1 = setTimeout(onResize, 300);
    const t2 = setTimeout(onResize, 1200);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", cancelOnWheelOrTouch);
      window.removeEventListener("touchstart", cancelOnWheelOrTouch);
      observer.disconnect();
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(leaveTimerRef.current);
      if (scrollAnimRef.current) cancelAnimationFrame(scrollAnimRef.current);
    };
  }, [pathname, handleScroll, updateSectionPositions]);

  const jumpToProgress = useCallback(
    (targetProgress, duration = 0.85) => {
      if (typeof window === "undefined") return;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      smoothScrollTo(targetProgress * docH, duration);
    },
    [smoothScrollTo]
  );

  const jumpToSection = useCallback(
    (id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 24);
      smoothScrollTo(top, 0.95);
    },
    [smoothScrollTo]
  );

  const getProgressFromClientY = useCallback((clientY) => {
    const rail = railRef.current;
    if (!rail) return 0;
    const rect = rail.getBoundingClientRect();
    const usableH = Math.max(1, rect.height - PAD * 2);
    const relativeY = clientY - rect.top - PAD;
    return Math.min(1, Math.max(0, relativeY / usableH));
  }, []);

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    const pct = getProgressFromClientY(e.clientY);
    jumpToProgress(pct, 0.35);
  };

  const handlePointerMove = (e) => {
    const rail = railRef.current;
    if (!rail) return;
    const rect = rail.getBoundingClientRect();
    setMouseY(e.clientY - rect.top);
    const pct = getProgressFromClientY(e.clientY);
    setHoverPct(pct);

    if (isDragging) {
      jumpToProgress(pct, 0);
    }
  };

  const handlePointerUp = (e) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        /* pointer already released */
      }
    }
  };

  const handleMouseEnter = () => {
    clearTimeout(leaveTimerRef.current);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    if (isDragging) return;
    leaveTimerRef.current = setTimeout(() => {
      setIsHovered(false);
      setMouseY(null);
    }, 350);
  };

  const visibleSections = useMemo(
    () =>
      isHome
        ? HOME_SECTIONS.filter((sec) => sectionPcts[sec.id] !== undefined)
        : [],
    [isHome, sectionPcts]
  );

  const railH = Math.max(240, winHeight - 80);
  const usableH = Math.max(1, railH - PAD * 2);


  return (
    <div className="hidden lg:block select-none">
      {/* Floating section anchors on Home */}
      {visibleSections.length > 0 && (
        <div className="fixed inset-y-0 right-16 z-40 pointer-events-none flex flex-col justify-end">
          <div className="relative w-56 h-[calc(100svh-5rem)] pointer-events-none">
            {visibleSections.map((sec, i) => {
              const isActive = activeSectionId === sec.id;
              const secPct = sectionPcts[sec.id] ?? i / Math.max(1, visibleSections.length - 1);
              const isVertical = !isHovered && isActive;
              const activeIdx = Math.max(
                0,
                visibleSections.findIndex((s) => s.id === activeSectionId)
              );

              const crossedLandmarks = visibleSections.filter(
                (s, idx) => s.isLandmark && idx < activeIdx
              );
              const crossedIndex = crossedLandmarks.findIndex((s) => s.id === sec.id);

              const upcomingLandmarks = visibleSections.filter(
                (s, idx) => s.isLandmark && idx > activeIdx
              );
              const upcomingIndex = upcomingLandmarks.findIndex((s) => s.id === sec.id);

              const crossedTopY = 72 + crossedIndex * 22;
              const upcomingBottom = (upcomingLandmarks.length - 1 - upcomingIndex) * 24 + 20;
              const upcomingY = railH - upcomingBottom - 14;
              const expandedY = PAD + secPct * usableH - 10;

              const topBoundary =
                crossedLandmarks.length > 0
                  ? 72 + crossedLandmarks.length * 22 + 24
                  : PAD + 10;
              const bottomBoundary =
                upcomingLandmarks.length > 0
                  ? railH - (upcomingLandmarks.length * 24 + 50)
                  : railH - 60;
              const verticalY = Math.min(
                bottomBoundary,
                Math.max(topBoundary, PAD + scrollProgress * usableH + 28)
              );

              let targetY = expandedY;
              let targetRotation = 0;
              let isVisible = isHovered;

              if (isHovered) {
                targetY = expandedY;
                targetRotation = 0;
                isVisible = true;
              } else if (isActive) {
                targetY = verticalY;
                targetRotation = -90;
                isVisible = true;
              } else if (sec.isLandmark && i < activeIdx && crossedIndex >= 0) {
                targetY = crossedTopY;
                targetRotation = 0;
                isVisible = true;
              } else if (sec.isLandmark && i > activeIdx && upcomingIndex >= 0) {
                targetY = upcomingY;
                targetRotation = 0;
                isVisible = true;
              } else {
                isVisible = false;
              }

              const transitionRule = reduceMotion
                ? "none"
                : isHovered
                ? `transform 480ms cubic-bezier(0.16, 1, 0.3, 1) ${i * 20}ms, opacity 240ms ease-out`
                : isVertical
                ? "none"
                : `transform 420ms cubic-bezier(0.16, 1, 0.3, 1) ${
                    (visibleSections.length - 1 - i) * 12
                  }ms, opacity 200ms ease-out`;

              const style = {
                position: "absolute",
                top: "0px",
                right: isVertical ? "-6px" : "0px",
                transform: `translate3d(0, ${Math.round(targetY)}px, 0) rotate(${targetRotation}deg)`,
                transformOrigin: "right center",
                opacity: isVisible ? 1 : 0,
                pointerEvents: isVisible ? "auto" : "none",
                transition: transitionRule,
              };

              return (
                <button
                  key={sec.id}
                  type="button"
                  style={style}
                  onClick={() => jumpToSection(sec.id)}
                  aria-label={`Jump to ${sec.label}`}
                  className={`group cursor-target pointer-events-auto flex items-center justify-end gap-2 text-right whitespace-nowrap py-1 outline-none transition-colors duration-200 ease-out ${
                    isActive
                      ? "text-bright-purple font-bold"
                      : i < activeIdx
                      ? "text-[#EAEAEA]/45 hover:text-[#EAEAEA]"
                      : "text-[#EAEAEA]/60 hover:text-[#EAEAEA]"
                  }`}
                >
                  {isHovered && (
                    <span
                      className={`h-px transition-[width,background-color] duration-250 ease-out ${
                        isActive
                          ? "w-4 bg-bright-purple"
                          : "w-2 bg-white/20 group-hover:w-3 group-hover:bg-bright-purple/75"
                      }`}
                    />
                  )}
                  <span
                    className={`font-mono tracking-widest text-bright-purple/75 opacity-0 group-hover:opacity-100 transition-opacity duration-150 ${
                      isActive ? "text-[12px]" : "text-[11px]"
                    }`}
                  >
                    {sec.num}
                  </span>
                  <span
                    className={`font-mono uppercase transition-colors duration-200 ease-out ${
                      isActive
                        ? "text-[13px] text-bright-purple tracking-[0.2em] font-bold"
                        : "text-[11px] tracking-[0.14em]"
                    }`}
                  >
                    {isHovered ? sec.label : sec.shortLabel}
                  </span>
                  {isActive && !isVertical && (
                    <span className="size-1.5 rounded-full bg-bright-purple shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Precision Ruler Scrollbar Rail */}
      <div
        ref={railRef}
        role="scrollbar"
        aria-controls="root"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow="0"
        aria-label="Page navigation ruler"
        style={{ top: "4.5rem", height: "calc(100svh - 5rem)", width: "56px" }}
        className="fixed right-0 z-40 cursor-crosshair overflow-hidden pointer-events-auto select-none"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Left-feathered frosted glass rail backdrop */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 pointer-events-none transition-[background-color,opacity] duration-250 ease-out ${
            isHovered
              ? "backdrop-blur-[8px] bg-black/65 [mask-image:linear-gradient(to_left,black_50%,rgba(0,0,0,0.6)_70%,rgba(0,0,0,0.15)_85%,transparent_100%)]"
              : "backdrop-blur-[2px] bg-black/25 [mask-image:linear-gradient(to_left,black_30%,transparent_100%)]"
          }`}
        />

        {/* Scroll position marker line + live tabular percentage */}
        <div
          aria-hidden="true"
          ref={markerRef}
          className="absolute inset-x-0 top-0 -translate-y-1/2 pointer-events-none flex items-center justify-end"
        >
          <span
            className={`h-px bg-bright-purple transition-[width,opacity] duration-200 ease-out ${
              isHovered ? "w-full opacity-100" : "w-3.5 opacity-70"
            }`}
          />
          <span
            className={`absolute right-1 top-2 font-mono text-[11px] font-bold tracking-wider tabular-nums px-1.5 py-0.5 border transition-[color,background-color,border-color,opacity] duration-200 ease-out ${
              isHovered
                ? "text-bright-purple bg-black/95 border-bright-purple/45 opacity-100"
                : "text-bright-purple/80 bg-black/75 border-bright-purple/25 opacity-80"
            }`}
          >
            <span ref={percentRef} />
          </span>
        </div>

        {/* 101 Ticks */}
        <div aria-hidden="true" className="absolute inset-x-0 inset-y-6 pointer-events-none">
          <Ticks
            isHovered={isHovered}
            mouseY={mouseY}
            usableH={usableH}
            reduceMotion={Boolean(reduceMotion)}
          />
        </div>

        {/* Hover Laser Scrubber */}
        {isHovered && mouseY !== null && (
          <div
            aria-hidden="true"
            style={{ top: `${mouseY}px` }}
            className="absolute inset-x-0 -translate-y-1/2 pointer-events-none flex items-center justify-end"
          >
            <span className="mr-6 font-mono text-[11px] font-bold tabular-nums text-bright-purple tracking-widest bg-black/95 px-1.5 py-0.5 border border-bright-purple/45">
              {Math.round(hoverPct * 100).toString().padStart(2, "0")}
            </span>
            <span className="w-full h-px bg-bright-purple" />
          </div>
        )}
      </div>
    </div>
  );
}
