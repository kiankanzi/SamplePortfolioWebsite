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
  All instances share one frame loop that reads every position first and only then
  lets each effect write its styles, so a frame costs one layout however many there are.
*/
type ScrollEntry = { el: HTMLElement; fx: (rect: DOMRect, vh: number, el: HTMLElement) => void; near: boolean };
const scrollEntries = new Set<ScrollEntry>();
let scrollRaf = 0;
const scrollFrame = () => {
  scrollRaf = 0;
  const vh = window.innerHeight;
  const live = [...scrollEntries].filter((e) => e.near);
  const rects = live.map((e) => e.el.getBoundingClientRect());
  live.forEach((e, i) => e.fx(rects[i], vh, e.el));
};
const queueScrollFrame = () => {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(scrollFrame);
};

export function useScrollFx<T extends HTMLElement>(
  ref: RefObject<T | null>,
  fx: (rect: DOMRect, vh: number, el: T) => void,
  deps: unknown[] = [],
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const entry: ScrollEntry = { el, fx: fx as ScrollEntry["fx"], near: true };
    if (!scrollEntries.size) {
      window.addEventListener("scroll", queueScrollFrame, { passive: true });
      window.addEventListener("resize", queueScrollFrame);
    }
    scrollEntries.add(entry);
    const io = new IntersectionObserver(
      ([e]) => {
        entry.near = e.isIntersecting;
        if (entry.near) queueScrollFrame();
      },
      { rootMargin: "50% 0px 50% 0px" },
    );
    io.observe(el);
    queueScrollFrame();
    return () => {
      io.disconnect();
      scrollEntries.delete(entry);
      if (!scrollEntries.size) {
        window.removeEventListener("scroll", queueScrollFrame);
        window.removeEventListener("resize", queueScrollFrame);
        cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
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
