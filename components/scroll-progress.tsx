"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/i18n";
import { shownAll } from "@/lib/scroll";

/*
  Liquid-glass progress capsule, fixed at the bottom of the screen: one segment per
  section (data-label), filled as the visitor reads through it, the share of the page
  left to go, and the name of the current section. Segments jump to their section.
*/
type Item = { label: string; el: HTMLElement };

export function ScrollProgress() {
  const t = useT();
  const origin = t.dir === "rtl" ? "origin-right" : "origin-left";
  const pathname = usePathname();
  const [items, setItems] = useState<Item[]>([]);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const tracks = useRef<(HTMLSpanElement | null)[]>([]);
  const pct = useRef<HTMLSpanElement>(null);
  const name = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const read = () =>
      setItems(
        shownAll<HTMLElement>("main [data-label]").map((el) => ({ label: el.dataset.label ?? "", el })),
      );
    const t1 = window.setTimeout(read, 50);
    const t2 = window.setTimeout(read, 700);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);

  useEffect(() => {
    if (!items.length) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = Math.max(1, document.documentElement.scrollHeight - vh);
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      // Text is only written when it changes: the same text again would still cost a layout.
      const share = `${String(Math.round(p * 100)).padStart(2, "0")}%`;
      if (pct.current && pct.current.textContent !== share) pct.current.textContent = share;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      const mid = window.scrollY + vh * 0.5;
      let current = 0;
      // Read every position first, then write: one layout per frame.
      const rects = items.map((it) => it.el.getBoundingClientRect());
      rects.forEach((r, i) => {
        const top = r.top + window.scrollY;
        const f = Math.min(1, Math.max(0, (mid - top) / Math.max(1, r.height)));
        if (mid >= top) current = i;
        const s = fills.current[i];
        if (s) s.style.transform = `scaleX(${f})`;
      });
      tracks.current.forEach((t, i) => t && t.toggleAttribute("data-current", i === current));
      const label = items[current]?.label ?? "";
      if (name.current && name.current.textContent !== label) name.current.textContent = label;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [items]);

  if (items.length < 2) return null;

  const go = (el: HTMLElement) => {
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(el, { offset: -10 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <nav
      aria-label={t.ui.progress}
      className="progress-capsule lg fixed bottom-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full py-2 ps-4 pe-2 text-xs md:bottom-5 md:gap-4"
    >
      <span ref={name} className="hidden min-w-[5.5rem] font-medium text-ink sm:inline" aria-live="off" />
      <ol className="flex items-center gap-1">
        {items.map((it, i) => (
          <li key={it.label + i}>
            <button
              type="button"
              onClick={() => go(it.el)}
              aria-label={`${t.ui.goTo} ${it.label}`}
              className="group flex h-6 items-center px-0.5"
            >
              <span
                ref={(el) => {
                  tracks.current[i] = el;
                }}
                className="relative block h-1 w-4 overflow-hidden rounded-full bg-over/10 transition-[width,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:bg-over/25 data-[current]:w-9 md:w-6 md:data-[current]:w-14"
              >
                <span
                  ref={(el) => {
                    fills.current[i] = el;
                  }}
                  className={`absolute inset-0 ${origin} rounded-full bg-accent-bright shadow-[0_0_10px_var(--color-accent-bright)]`}
                  style={{ transform: "scaleX(0)" }}
                />
              </span>
            </button>
          </li>
        ))}
      </ol>
      <span className="tag w-10 text-left text-ink" dir="ltr">
        <span ref={pct}>00%</span>
      </span>
      <span aria-hidden="true" className="absolute inset-x-5 -bottom-px h-px overflow-hidden rounded-full">
        <span ref={bar} className={`block h-full ${origin} bg-accent-bright/60`} style={{ transform: "scaleX(0)" }} />
      </span>
    </nav>
  );
}
