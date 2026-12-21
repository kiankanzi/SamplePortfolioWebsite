"use client";

import { useEffect, useRef } from "react";

const en = new Intl.NumberFormat("en-US");

/*
  Counts up each time it scrolls into view (and resets when it leaves), in English digits.
  Shows the final number without scripts or under reduced motion.
  The count is written straight into the text React rendered, and only when the number
  changes, so a running count never re-renders the component.
*/
export function CountUp({ value, duration = 1400 }: { value: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let shown = value;
    const show = (n: number) => {
      if (n === shown) return;
      shown = n;
      // Same text node, new characters: React keeps track of the node it rendered.
      if (el.firstChild) el.firstChild.nodeValue = en.format(n);
    };
    const io = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf);
        if (!entry.isIntersecting) {
          show(0);
          return;
        }
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          show(Math.round(value * (1 - Math.pow(1 - t, 3))));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      show(value);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {en.format(value)}
    </span>
  );
}
