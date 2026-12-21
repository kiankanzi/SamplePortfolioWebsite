"use client";

import { useRef, type ReactNode } from "react";
import { isLite } from "@/lib/lite";
import { clamp, easeOut, useScrollFx } from "@/lib/scroll";

/* Panels are thin glass sheets over the particle world: a faint tint and a light rim. */
const tones = {
  glass: "panel-glass",
  deep: "bg-void/70",
  clear: "",
};

/*
  Section that expands as it scrolls in and tucks back as it scrolls out: its background
  panel grows from an inset, rounded card to the full width, and its content settles from
  a slightly smaller scale. Under reduced motion it is a plain full-width panel.
  The content is never faded: glass inside a faded parent can no longer blur the world
  behind it. Once settled, the content drops its transform and its layer.
  On the lite tier only the panel moves: there the content would grow by a few pixels at
  most, and lifting a whole section onto its own layer and back at every boundary costs a
  phone more than that is worth.
*/
export function ScrollPanel({
  children,
  tone = "glass",
  className = "",
  id,
  label,
  labelledBy,
  world,
  dim,
  navLabel,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
  id?: string;
  label?: string;
  labelledBy?: string;
  /** Shape the particle world takes behind this section. */
  world?: string;
  dim?: number;
  /** Name shown in the progress bar. */
  navLabel?: string;
}) {
  const outer = useRef<HTMLElement>(null);
  const bg = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useScrollFx(outer, (r, vh) => {
    const enter = easeOut(clamp((vh - r.top) / (vh * 0.75)));
    const exit = easeOut(clamp(r.bottom / (vh * 0.75)));
    const k = Math.min(enter, exit);
    const w = window.innerWidth;
    const maxX = w < 768 ? 10 : Math.min(w * 0.035, 56);
    const x = (1 - k) * maxX;
    const y = (1 - k) * Math.min(maxX, 32);
    const settled = k > 0.999;
    if (bg.current) bg.current.style.clipPath = settled ? "" : `inset(${y}px ${x}px round ${(1 - k) * 36}px)`;
    if (inner.current && !isLite()) {
      inner.current.style.transform = settled ? "" : `scale(${0.965 + 0.035 * k})`;
      inner.current.style.willChange = settled ? "" : "transform";
    }
  });

  return (
    <section
      ref={outer}
      id={id}
      data-world={world}
      data-world-dim={dim}
      data-label={navLabel}
      aria-label={label}
      aria-labelledby={labelledBy}
      className={`relative isolate ${className}`}
    >
      <div ref={bg} aria-hidden="true" className={`absolute inset-0 -z-10 ${tones[tone]}`} />
      <div ref={inner} className="origin-top">
        {children}
      </div>
    </section>
  );
}
