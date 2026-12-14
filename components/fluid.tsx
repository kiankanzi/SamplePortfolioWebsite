"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/*
  Fluid, scroll-linked motion for cards (in place of one-off entrance animations).
  One shared loop places every registered item from where it sits on screen: it rises,
  sharpens and settles as it reaches the middle, drifts and softens as it leaves, and
  leans a little with the scroll speed, all smoothed so it moves like a liquid.
*/
type Item = { el: HTMLElement; depth: number; y: number; s: number; o: number; skew: number; fresh: boolean };
const items = new Set<Item>();
let raf = 0;
let lastY = 0;
let vel = 0;
let running = false;

const tick = () => {
  raf = 0;
  const vh = window.innerHeight;
  const sy = window.scrollY;
  vel += (sy - lastY - vel) * 0.15;
  lastY = sy;
  let busy = Math.abs(vel) > 0.05;
  for (const it of items) {
    const r = it.el.getBoundingClientRect();
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
    const c = r.top + r.height / 2;
    const d = (c - vh / 2) / (vh / 2 + r.height / 2); // -1 (leaving top) .. 1 (entering bottom)
    const vis = 1 - Math.min(1, Math.max(0, (Math.abs(d) - 0.35) / 0.65));
    const ty = d * (1 - vis) * 90 * it.depth;
    const ts = 0.92 + 0.08 * vis;
    const to = vis > 0.999 ? 1 : 0.12 + 0.88 * vis;
    const tk = Math.max(-4, Math.min(4, vel * -0.06 * it.depth));
    if (it.fresh) {
      // First frame: start where it belongs, no flash.
      [it.y, it.s, it.o, it.fresh] = [ty, ts, to, false];
    }
    it.y += (ty - it.y) * 0.12;
    it.s += (ts - it.s) * 0.12;
    it.o += (to - it.o) * 0.12;
    it.skew += (tk - it.skew) * 0.1;
    it.el.style.transform = `translate3d(0, ${it.y.toFixed(2)}px, 0) scale(${it.s.toFixed(4)}) skewY(${it.skew.toFixed(3)}deg)`;
    // Exactly 1 when settled: any lower opacity would flatten the glass inside the card.
    it.el.style.opacity = it.o > 0.995 ? "1" : it.o.toFixed(3);
    if (Math.abs(ty - it.y) > 0.1 || Math.abs(to - it.o) > 0.002 || Math.abs(tk - it.skew) > 0.01) busy = true;
  }
  if (busy) raf = requestAnimationFrame(tick);
};
const kick = () => {
  if (!raf) raf = requestAnimationFrame(tick);
};
const ensure = () => {
  if (running) return;
  running = true;
  lastY = window.scrollY;
  window.addEventListener("scroll", kick, { passive: true });
  window.addEventListener("resize", kick);
};

export function Fluid({
  children,
  className = "",
  depth = 1,
  style,
}: {
  children: ReactNode;
  className?: string;
  /** How far the item travels: 1 is the default, lower for large items. */
  depth?: number;
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const it: Item = { el, depth, y: 0, s: 1, o: 1, skew: 0, fresh: true };
    items.add(it);
    ensure();
    kick();
    return () => {
      items.delete(it);
      el.style.transform = "";
      el.style.opacity = "";
    };
  }, [depth]);
  return (
    <div ref={ref} data-fluid="" className={className} style={style}>
      {children}
    </div>
  );
}
