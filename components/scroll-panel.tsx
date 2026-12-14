"use client";

import { useRef, type ReactNode } from "react";
import { clamp, easeOut, useScrollFx } from "@/lib/scroll";

const tones = {
  paper: "bg-paper",
  ink: "bg-ink",
  canvas: "bg-canvas",
};

/*
  Section that expands as it scrolls in and tucks back as it scrolls out: its background
  panel grows from an inset, rounded card to the full width, and its content settles from
  a slightly smaller scale. Under reduced motion it is a plain full-width panel.
*/
export function ScrollPanel({
  children,
  tone = "paper",
  className = "",
  id,
  dark = false,
  label,
  labelledBy,
}: {
  children: ReactNode;
  tone?: keyof typeof tones;
  className?: string;
  id?: string;
  dark?: boolean;
  label?: string;
  labelledBy?: string;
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
    if (bg.current) bg.current.style.clipPath = `inset(${y}px ${x}px round ${(1 - k) * 36}px)`;
    if (inner.current) {
      inner.current.style.transform = `scale(${0.965 + 0.035 * k})`;
      inner.current.style.opacity = String(0.35 + 0.65 * k);
    }
  });

  return (
    <section
      ref={outer}
      id={id}
      data-theme={dark ? "dark" : undefined}
      aria-label={label}
      aria-labelledby={labelledBy}
      className={`relative isolate ${dark ? "text-paper" : ""} ${className}`}
    >
      <div ref={bg} aria-hidden="true" className={`absolute inset-0 -z-10 will-change-[clip-path] ${tones[tone]}`} />
      <div ref={inner} className="origin-top will-change-transform">
        {children}
      </div>
    </section>
  );
}
