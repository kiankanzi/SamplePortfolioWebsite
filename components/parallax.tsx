"use client";

import { useRef, type ReactNode } from "react";
import { clamp, useScrollFx } from "@/lib/scroll";

/* Moves its content against the scroll while it crosses the screen (comes and goes). */
export function Parallax({ children, amount = 6, className = "" }: { children: ReactNode; amount?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useScrollFx(ref, (r, vh, el) => {
    const p = clamp((vh - r.top) / (vh + r.height)); // 0 entering at the bottom, 1 leaving at the top
    el.style.transform = `translateY(${(0.5 - p) * amount}%) scale(${1 + amount / 100})`;
  });
  return (
    <div ref={ref} className={`h-full will-change-transform ${className}`}>
      {children}
    </div>
  );
}
