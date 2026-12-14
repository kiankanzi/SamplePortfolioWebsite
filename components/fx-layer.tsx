"use client";

import { useEffect, useRef } from "react";

const GLASS = ".lg, .pill-light, .pill-dark, .pill-accent";

/*
  Global modifiers: the SVG filter that refracts what is behind the liquid glass
  (Chromium only), the pointer-following highlight on glass, progressive blur at the
  top and bottom of the screen, film grain, and a glass ring that trails the pointer.
*/
export function FxLayer() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const reducedGlass = window.matchMedia("(prefers-reduced-transparency: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const brands = (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands ?? [];
    const chromium = brands.some((b) => /Chromium|Google Chrome|Microsoft Edge/.test(b.brand));
    if (chromium && fine && !reducedGlass) root.classList.add("lg-refract");

    let current: HTMLElement | null = null;
    const pos = { x: -100, y: -100, tx: -100, ty: -100 };
    let raf = 0;
    const el = ring.current;
    const showRing = fine && !reducedMotion && el;

    const loop = () => {
      raf = 0;
      pos.x += (pos.tx - pos.x) * 0.18;
      pos.y += (pos.ty - pos.y) * 0.18;
      if (el) el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      if (Math.abs(pos.tx - pos.x) + Math.abs(pos.ty - pos.y) > 0.3) raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement).closest<HTMLElement>(GLASS);
      if (current && current !== target) current.style.removeProperty("--mx");
      current = target;
      if (target) {
        const r = target.getBoundingClientRect();
        target.style.setProperty("--mx", `${e.clientX - r.left}px`);
        target.style.setProperty("--my", `${e.clientY - r.top}px`);
      }
      if (showRing && e.pointerType === "mouse") {
        pos.tx = e.clientX;
        pos.ty = e.clientY;
        if (pos.x < -50) {
          pos.x = pos.tx;
          pos.y = pos.ty;
        }
        el.style.opacity = "1";
        el.classList.toggle("is-active", !!(e.target as HTMLElement).closest("a, button, [role=button], label"));
        if (!raf) raf = requestAnimationFrame(loop);
      }
    };
    const onLeave = () => el && (el.style.opacity = "0");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      root.classList.remove("lg-refract");
    };
  }, []);

  return (
    <>
      <svg aria-hidden="true" width="0" height="0" className="pointer-events-none absolute">
        <filter id="lg-refract" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.011" numOctaves="2" seed="9" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="3" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="34" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div aria-hidden="true" className="edge-blur top">
        <div />
        <div />
        <div />
      </div>
      <div aria-hidden="true" className="edge-blur bottom">
        <div />
        <div />
        <div />
      </div>
      <div aria-hidden="true" className="grain" />
      <div ref={ring} aria-hidden="true" className="cursor-ring lg opacity-0 max-lg:hidden" />
    </>
  );
}
