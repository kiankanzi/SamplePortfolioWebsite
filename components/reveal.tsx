"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/*
  Scroll reveal, after lusion.co:
  - "up":    fades and rises into place (paragraphs, small blocks)
  - "tilt":  rises from below with a slight tilt that straightens (cards)
  - "lines": each masked line (<Lines>) slides up from behind its edge (headings)
  Only elements that start below the fold, or hidden behind "view more", are armed,
  so nothing already on screen blinks out when scripts load.
*/
export function Reveal({
  children,
  variant = "up",
  delay = 0,
  className = "",
  as: Tag = "div",
  id,
}: {
  children: ReactNode;
  variant?: "up" | "tilt" | "lines";
  delay?: number;
  className?: string;
  as?: ElementType;
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const rect = el.getBoundingClientRect();
    const hidden = rect.width === 0 && rect.height === 0;
    if (!hidden && rect.top < window.innerHeight * 0.9) return; // already on screen

    el.setAttribute("data-armed", "");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        requestAnimationFrame(() => el.setAttribute("data-revealed", ""));
        io.disconnect();
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} id={id} data-reveal={variant} className={className} style={{ "--d": delay } as CSSProperties}>
      {children}
    </Tag>
  );
}

/* Masked lines for headings: pass the lines as authored, each slides up in turn. */
export function Lines({ lines }: { lines: ReactNode[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="ln" style={{ "--l": i } as CSSProperties}>
          <span>{line}</span>
        </span>
      ))}
    </>
  );
}
