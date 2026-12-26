"use client";

import { useEffect, useRef } from "react";
import { isLite, slowTick } from "@/lib/lite";

type Flake = { x: number; y: number; r: number; v: number; sway: number; phase: number; a: number };

/* x and y are shares of the screen, so a resize only stretches the field. */
const makeFlake = (): Flake => {
  const depth = Math.random();
  return {
    x: Math.random(),
    y: Math.random(),
    r: 0.9 + depth * 1.7,
    v: 14 + depth * 24, // px per second
    sway: 6 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    a: 0.25 + depth * 0.45,
  };
};

/*
  Seasonal touch: sparse snow falling in front of the page (the decorations on the page
  itself are in festive-decor.tsx). The head script (lib/ready.ts) sets html.festive from
  1 December to 6 January by the visitor's clock; the rest of the year globals.css hides it
  all and the snow loop never starts. No snow for reduced motion, or over the
  collaboration steps section (html.festive-off).
*/
export function Festive() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    const root = document.documentElement;
    if (!el || !ctx || !root.classList.contains("festive")) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const lite = isLite();

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = 0;
    let flakes: Flake[] = [];

    const draw = (now: number) => {
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      ctx.clearRect(0, 0, w, h);
      // White would vanish on the light page: there the flakes are a soft blue-grey.
      ctx.fillStyle = ctx.strokeStyle = root.dataset.theme === "light" ? "#7f95bd" : "#ffffff";
      ctx.lineWidth = 1.1;
      for (const f of flakes) {
        f.y += (f.v * dt) / h;
        if (f.y > 1.02) {
          f.y = -0.02;
          f.x = Math.random();
        }
        ctx.globalAlpha = f.a;
        const x = f.x * w + Math.sin(now / 2600 + f.phase) * f.sway;
        const y = f.y * h;
        ctx.beginPath();
        if (f.r > 2.1) {
          // The nearest flakes are six-armed crystals, turning as they fall.
          for (let k = 0; k < 3; k++) {
            const a = now / 5000 + f.phase + (k * Math.PI) / 3;
            const dx = Math.cos(a) * f.r * 2.2;
            const dy = Math.sin(a) * f.r * 2.2;
            ctx.moveTo(x - dx, y - dy);
            ctx.lineTo(x + dx, y + dy);
          }
          ctx.stroke();
        } else {
          ctx.arc(x, y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!lite || slowTick(now)) draw(now);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (motion.matches) ctx.clearRect(0, 0, w, h);
      else if (!document.hidden) raf = requestAnimationFrame(frame);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, el.clientWidth);
      h = Math.max(1, el.clientHeight);
      el.width = Math.round(w * dpr);
      el.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(70, Math.max(24, (w * h) / 22000)));
      flakes = Array.from({ length: count }, (_, i) => flakes[i] ?? makeFlake());
      // Sizing a canvas clears it: redraw at once so the snow does not blink.
      if (!motion.matches) draw(last || performance.now());
    };

    resize();
    sync();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return <canvas ref={canvas} aria-hidden="true" className="festive-snow" />;
}
