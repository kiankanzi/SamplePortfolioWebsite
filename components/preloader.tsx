"use client";

import { useEffect, useRef } from "react";
import { LogoMark } from "@/components/logo";

const FA = "۰۱۲۳۴۵۶۷۸۹".split("");

/*
  First-visit preloader: a black screen, a thin bar and a rolling three-digit counter
  (۰۰۰ to ۱۰۰), then the logo mark and a slanted wipe that uncovers the page.
  Skipped on later visits in the same session and under reduced motion (head script).
*/
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    if (!el) return;
    if (root.classList.contains("pv-seen")) {
      el.remove();
      return;
    }

    root.style.overflow = "hidden";
    const digits = [...el.querySelectorAll<HTMLElement>(".pv-digit > span")];
    const bar = el.querySelector<HTMLElement>(".pv-bar > span");
    const timers: number[] = [];
    let raf = 0;
    const start = performance.now();
    const DURATION = 1500;

    const set = (v: number) => {
      const s = String(v).padStart(3, "0");
      digits.forEach((d, i) => d.style.setProperty("--v", s[i]));
      bar?.style.setProperty("--p", String(v / 100));
    };

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION);
      // Uneven progress, like real loading: quick start, a pause, a fast finish.
      const eased = t < 0.5 ? 0.5 * Math.pow(t / 0.5, 0.6) * 0.42 / 0.5 : 0.42 + 0.58 * Math.pow((t - 0.5) / 0.5, 1.8);
      set(Math.round(Math.min(1, eased) * 100));
      if (t < 1) raf = requestAnimationFrame(tick);
      else {
        timers.push(window.setTimeout(() => el.classList.add("is-mark"), 120));
        timers.push(window.setTimeout(reveal, 650));
      }
    };
    raf = requestAnimationFrame(tick);

    const reveal = () => {
      root.style.overflow = "";
      window.scrollTo(0, 0);
      root.classList.add("is-ready");
      const anim = el.animate(
        [
          { clipPath: "polygon(-40% 0%, 140% 0%, 120% 100%, -40% 100%)" },
          { clipPath: "polygon(-40% 0%, 0% 0%, -20% 100%, -40% 100%)" },
        ],
        { duration: 900, easing: "cubic-bezier(0.4, 0, 0.1, 1)", fill: "forwards" },
      );
      anim.onfinish = () => el.remove();
    };

    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      root.style.overflow = "";
    };
  }, []);

  return (
    <div id="preloader" ref={ref} aria-hidden="true">
      <div className="pv-bar">
        <span />
      </div>
      <LogoMark className="pv-mark text-paper" />
      <div className="pv-count">
        {[0, 1, 2].map((i) => (
          <div key={i} className="pv-digit">
            <span>
              {FA.map((d) => (
                <span key={d} className="block h-[1em]">
                  {d}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
