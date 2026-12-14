"use client";

import { useEffect, type RefObject } from "react";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Progress of v through [a, b], clamped to 0..1. */
export const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
  Calls fx(rect, viewportHeight) on every animation frame in which the page scrolled
  or resized, while the element is near the screen. Skipped under reduced motion.
*/
export function useScrollFx<T extends HTMLElement>(
  ref: RefObject<T | null>,
  fx: (rect: DOMRect, vh: number, el: T) => void,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    let raf = 0;
    let near = true;
    const run = () => {
      raf = 0;
      if (near) fx(el.getBoundingClientRect(), window.innerHeight, el);
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting;
        if (near) queue();
      },
      { rootMargin: "50% 0px 50% 0px" },
    );
    io.observe(el);
    run();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/*
  With Cache Components, Next.js keeps recently visited pages in the DOM as hidden
  copies (for instant back and forward). Section lookups must skip those.
*/
export const isShown = (el: Element) => el.getClientRects().length > 0;
export const shownAll = <T extends Element>(selector: string): T[] =>
  [...document.querySelectorAll<T>(selector)].filter(isShown);
