"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
  Drops its content into place the first time it scrolls into view.
  Only elements that start below the fold (or hidden, e.g. behind "view more")
  are armed, so nothing that is already on screen blinks out on hydration.
*/
export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const hidden = rect.width === 0 && rect.height === 0;
    if (!hidden && rect.top < window.innerHeight * 0.92) return; // already on screen

    el.setAttribute("data-armed", "");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        // Next frame, so a just-displayed element starts from its armed state.
        requestAnimationFrame(() => el.setAttribute("data-revealed", ""));
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} data-reveal="" className={className} style={{ "--d": delay } as CSSProperties}>
      {children}
    </div>
  );
}
