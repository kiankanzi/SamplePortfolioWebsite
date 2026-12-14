"use client";

import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

/*
  Scroll reveal that comes and goes:
  - entering the screen, the element plays its entrance ("up", "tilt" or "lines");
  - leaving through the top, it plays the exit (rises and fades, lines slide out);
  - scrolling back, it returns the same way.
  Elements already on screen when scripts load are not hidden first, so nothing blinks.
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
  variant?: "up" | "lines";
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

    // The observer's first report says where the element starts, without forcing a
    // layout while the page hydrates: off screen (or in a hidden page copy) it is armed.
    let first = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        const r = entry.boundingClientRect;
        if (first) {
          first = false;
          if (!entry.isIntersecting && !r.width && !r.height) {
            el.setAttribute("data-armed", "");
            return;
          }
        }
        if (entry.isIntersecting) {
          el.removeAttribute("data-left");
          requestAnimationFrame(() => el.setAttribute("data-revealed", ""));
        } else if (entry.boundingClientRect.width || entry.boundingClientRect.height) {
          el.setAttribute("data-armed", "");
          el.removeAttribute("data-revealed");
          if (entry.boundingClientRect.top < 0) el.setAttribute("data-left", "");
          else el.removeAttribute("data-left");
        }
      },
      { rootMargin: "-4% 0px -6% 0px", threshold: 0 },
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

/* Masked lines for headings: pass the lines as authored, each slides in turn. */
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
