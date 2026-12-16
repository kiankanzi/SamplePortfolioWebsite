"use client";

import { useEffect, useRef } from "react";
import { MARK_R, MARK_RIBBON, MARK_VIEWBOX } from "@/lib/brand";

/*
  First-visit preloader: on a dotted ground the Ravand mark appears as a faint outline and fills
  in along its own 45-degree diagonal as loading runs (000% to 100%), then flies into the header
  logo while the screen lifts away. Skipped on later visits in the same session and under reduced
  motion (see the head script).
*/
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    if (!el) return;
    // The loader hides itself rather than leaving the page: React owns this element, and
    // removing it behind React's back breaks the next render of the layout (a language switch).
    if (root.classList.contains("pv-seen")) {
      el.hidden = true;
      return;
    }

    root.style.overflow = "hidden";
    const timers: number[] = [];
    const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms));
    let raf = 0;
    // Kept short: the loader is a brand moment, not a wait (about 1.6 s from start to lift).
    const DURATION = 1000;
    let start = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      // Uneven, like real loading: quick start, a short stall, a fast finish.
      const p = t < 0.45 ? 0.5 * Math.pow(t / 0.45, 0.7) : t < 0.6 ? 0.5 + 0.05 * ((t - 0.45) / 0.15) : 0.55 + 0.45 * Math.pow((t - 0.6) / 0.4, 1.6);
      el.style.setProperty("--p", p.toFixed(4));
      if (num.current) num.current.textContent = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
      if (t < 1) raf = requestAnimationFrame(tick);
      else finish();
    };

    later(() => el.classList.add("is-a"), 80);
    later(() => {
      start = performance.now();
      raf = requestAnimationFrame(tick);
    }, 160);

    const finish = () => {
      el.classList.add("is-b");
      later(() => el.classList.add("is-done"), 240);
      // The page turns ready a moment before the curtain lifts, so its entrance is already
      // moving underneath and the two overlap instead of leaving an empty beat.
      later(() => root.classList.add("is-ready"), 250);
      later(fly, 420);
    };

    const fly = () => {
      root.style.overflow = "";
      window.scrollTo(0, 0);
      root.classList.add("is-ready", "pv-flying");
      const from = mark.current?.getBoundingClientRect();
      const to = document.querySelector("[data-header-logo]")?.getBoundingClientRect();
      if (mark.current && from && to && to.width) {
        const dx = to.left + to.width / 2 - (from.left + from.width / 2);
        const dy = to.top + to.height / 2 - (from.top + from.height / 2);
        mark.current.animate(
          [{ transform: "none" }, { transform: `translate(${dx}px, ${dy}px) scale(${to.width / from.width})` }],
          { duration: 750, easing: "cubic-bezier(0.35, 0, 0, 1)", fill: "forwards" },
        );
      }
      const voidColor = getComputedStyle(root).getPropertyValue("--color-void").trim() || "#05060a";
      el.animate([{ backgroundColor: voidColor }, { backgroundColor: "transparent" }], {
        duration: 650,
        delay: 150,
        easing: "cubic-bezier(0.4, 0, 0.1, 1)",
        fill: "forwards",
      });
      el.style.backgroundImage = "none";
      el.style.pointerEvents = "none";
      later(() => {
        root.classList.remove("pv-flying");
        el.hidden = true;
      }, 760);
    };

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      root.style.overflow = "";
      root.classList.remove("pv-flying");
    };
  }, []);

  return (
    <div id="preloader" ref={ref} aria-hidden="true">
      <div className="pv-stack">
        <div ref={mark} className="pv-mark">
          {["pv-ghost", "pv-fill"].map((c) => (
            <svg key={c} viewBox={MARK_VIEWBOX} className={c}>
              <path d={MARK_RIBBON} />
              <path d={MARK_R} />
            </svg>
          ))}
        </div>
        <div className="pv-meta">
          <span>LOADING</span>
          <span className="pv-track">
            <span />
          </span>
          <span ref={num} className="pv-num">
            000%
          </span>
        </div>
      </div>
    </div>
  );
}
