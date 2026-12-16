import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import { getSingularityAnchor } from "../lib/singularityGeometry";

const STAR_COUNT = 104;
const SYNAPSE_RADIUS = 190;
const SYNAPSE_LINK_DIST = 115;
const TAU = Math.PI * 2;

export default function CosmicCanvas({ showSingularity = true, opacity = 1 }) {
  const canvasRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const { pathname } = useLocation();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      tx: width * 0.65,
      ty: height * 0.35,
      x: width * 0.65,
      y: height * 0.35,
      active: false,
    };

    const stars = Array.from({ length: STAR_COUNT }, (_, idx) => {
      const isAccent = idx % 7 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        radius: isAccent ? Math.random() * 1.3 + 0.9 : Math.random() * 1.1 + 0.45,
        alpha: isAccent ? 0.42 + Math.random() * 0.3 : 0.14 + Math.random() * 0.32,
        phase: Math.random() * TAU,
        accent: isAccent,
      };
    });

    const streaks = Array.from({ length: 24 }, (_, idx) => ({
      angle: (idx / 24) * TAU + Math.random() * 0.2,
      radiusMul: 1.18 + Math.random() * 1.15,
      speed: (0.0014 + Math.random() * 0.0022) * (idx % 2 === 0 ? 1 : 0.8),
      len: 0.14 + Math.random() * 0.26,
      alpha: 0.06 + Math.random() * 0.1,
    }));

    const resize = () => {
      const prevW = width || window.innerWidth;
      const prevH = height || window.innerHeight;
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const scaleX = width / prevW;
      const scaleY = height / prevH;
      for (let i = 0; i < stars.length; i++) {
        stars[i].x *= scaleX;
        stars[i].y *= scaleY;
      }
      if (!pointer.active) {
        pointer.tx = width * 0.65;
        pointer.ty = height * 0.35;
        pointer.x = pointer.tx;
        pointer.y = pointer.ty;
      }
    };

    const drawSingularityBackdrop = (t) => {
      if (!showSingularity) return;
      const { x: cx, y: cy, radius: baseR } = getSingularityAnchor(
        pathnameRef.current,
        width,
        height
      );

      // Ambient purple gravity halo
      const halo = ctx.createRadialGradient(
        cx,
        cy,
        baseR * 0.85,
        cx,
        cy,
        baseR * 3.4
      );
      halo.addColorStop(0, "rgba(154, 112, 245, 0.14)");
      halo.addColorStop(0.38, "rgba(154, 112, 245, 0.05)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 3.4, 0, TAU);
      ctx.fill();

      // Orbital accretion streaks
      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];
        const a = s.angle + t * s.speed * 60;
        const r = baseR * s.radiusMul;
        ctx.strokeStyle = `rgba(154, 112, 245, ${s.alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, a, a + s.len);
        ctx.stroke();
      }

      // Dark event horizon core
      ctx.fillStyle = "rgba(0, 0, 0, 0.92)";
      ctx.beginPath();
      ctx.arc(cx, cy, baseR, 0, TAU);
      ctx.fill();

      // Whisper-thin photon sphere ring
      ctx.strokeStyle = "rgba(154, 112, 245, 0.22)";
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(cx, cy, baseR * 1.04, 0, TAU);
      ctx.stroke();
    };

    const drawFrame = (timeSec, animate) => {
      ctx.clearRect(0, 0, width, height);

      drawSingularityBackdrop(timeSec);

      if (animate) {
        pointer.x += (pointer.tx - pointer.x) * 0.08;
        pointer.y += (pointer.ty - pointer.y) * 0.08;
      }

      const nearPointer = [];

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (animate) {
          s.x += s.vx;
          s.y += s.vy;

          // Subtle gravitational nudge toward pointer when active
          if (pointer.active) {
            const dx = pointer.x - s.x;
            const dy = pointer.y - s.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 24 && dist < SYNAPSE_RADIUS) {
              const pull = (1 - dist / SYNAPSE_RADIUS) * 0.18;
              s.x += (dx / dist) * pull;
              s.y += (dy / dist) * pull;
            }
          }

          if (s.x < -10) s.x = width + 10;
          if (s.x > width + 10) s.x = -10;
          if (s.y < -10) s.y = height + 10;
          if (s.y > height + 10) s.y = -10;
        }

        const distPtr = Math.hypot(pointer.x - s.x, pointer.y - s.y);
        if (distPtr < SYNAPSE_RADIUS) {
          nearPointer.push(s);
        }

        const twinkle = animate
          ? 0.8 + 0.2 * Math.sin(timeSec * 1.4 + s.phase)
          : 1;
        const alpha = (s.alpha * twinkle).toFixed(3);
        ctx.fillStyle = s.accent
          ? `rgba(154, 112, 245, ${alpha})`
          : `rgba(234, 234, 234, ${alpha})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, TAU);
        ctx.fill();
      }

      // Neural-synapse filaments near the pointer gravity well
      if (pointer.active || !animate) {
        ctx.lineWidth = 0.75;
        for (let i = 0; i < nearPointer.length; i++) {
          const a = nearPointer[i];
          for (let j = i + 1; j < nearPointer.length; j++) {
            const b = nearPointer[j];
            const d = Math.hypot(a.x - b.x, a.y - b.y);
            if (d < SYNAPSE_LINK_DIST) {
              const strength = (1 - d / SYNAPSE_LINK_DIST) * 0.14;
              ctx.strokeStyle = `rgba(154, 112, 245, ${strength.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
              ctx.stroke();
            }
          }
        }
      }
    };

    resize();
    window.addEventListener("resize", resize);

    if (reduceMotion) {
      drawFrame(0, false);
      return () => {
        window.removeEventListener("resize", resize);
      };
    }

    const onPointerMove = (e) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = true;
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    let rafId = 0;
    const start = performance.now();

    const tick = (now) => {
      if (!document.hidden) {
        drawFrame((now - start) * 0.001, true);
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [reduceMotion, showSingularity]);

  return (
    <canvas
      ref={canvasRef}
      style={{ opacity }}
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
