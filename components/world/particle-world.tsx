"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import type { ShapeKey, WorldScene } from "@/components/world/world-scene";
import { ease, isLite, slowTick } from "@/lib/lite";
import { onReady } from "@/lib/ready";
import { shownAll } from "@/lib/scroll";

/*
  Fixed canvas behind every page. Sections declare the shape they want with
  data-world="earth|rings|lattice|tunnel|stars|mark" (and optionally data-world-dim).
  While a section fills the screen the world holds its shape; across the boundary to the
  next section it morphs, over about one screen of scroll, so the story flows with the page.
  A section whose own panel covers the world while it fills the screen says so with
  data-world-rest, and the world stops drawing until the page moves on.
  On phones and tablets (the lite tier) the world draws its ambient motion 30 times a
  second and only follows the full frame rate while the page scrolls or the shape changes.
*/
type Sec = { top: number; bottom: number; shape: ShapeKey; dim: number; rest: boolean };

export function ParticleWorld() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pathname = usePathname();
  const sections = useRef<Sec[]>([]);

  // Re-read the page's sections whenever the route or layout changes.
  useEffect(() => {
    const read = () => {
      const y = window.scrollY;
      sections.current = shownAll<HTMLElement>("main [data-world]").map((el) => {
        const r = el.getBoundingClientRect();
        return {
          top: r.top + y,
          bottom: r.bottom + y,
          shape: el.dataset.world as ShapeKey,
          dim: el.dataset.worldDim ? Number(el.dataset.worldDim) : 1,
          rest: el.dataset.worldRest !== undefined,
        };
      });
    };
    read();
    const t1 = window.setTimeout(read, 300);
    const t2 = window.setTimeout(read, 1500);
    const ro = new ResizeObserver(read);
    const main = document.querySelector("main");
    if (main) ro.observe(main);
    window.addEventListener("resize", read);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      ro.disconnect();
      window.removeEventListener("resize", read);
    };
  }, [pathname]);

  useEffect(() => {
    const cvs = canvas.current;
    if (!cvs) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 48rem)").matches;
    const lite = isLite();
    let scene: WorldScene | null = null;
    let raf = 0;
    let disposed = false;
    let lastY = window.scrollY;
    let vel = 0;
    let dim = 1;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const t0 = performance.now();
    let lastFrame = 0;
    let lastDraw = 0;
    let stirred = 0; // when the page last scrolled, resized or changed theme
    const shown = { a: "" as ShapeKey | "", b: "" as ShapeKey | "", t: -1 };

    const pick = () => {
      const secs = sections.current;
      if (!secs.length) return { a: "earth" as ShapeKey, b: "earth" as ShapeKey, t: 0, dim: 1, rest: false };
      const vh = window.innerHeight;
      const top = window.scrollY;
      const y = top + vh / 2;
      const band = vh * 0.5;
      for (let k = 0; k < secs.length - 1; k++) {
        const b = secs[k].bottom;
        if (Math.abs(y - b) < band) {
          const t = (y - (b - band)) / (2 * band);
          const s = reduced ? (t < 0.5 ? 0 : 1) : t;
          return { a: secs[k].shape, b: secs[k + 1].shape, t: s, dim: secs[k].dim + (secs[k + 1].dim - secs[k].dim) * s, rest: false };
        }
      }
      let i = secs.findIndex((s) => y < s.bottom);
      if (i < 0) i = secs.length - 1;
      const sec = secs[i];
      return { a: sec.shape, b: sec.shape, t: 0, dim: sec.dim, rest: sec.rest && top >= sec.top && top + vh <= sec.bottom };
    };

    const frame = (now: number) => {
      raf = 0;
      // f: this frame's length in 60 fps frames, so the easing below keeps its pace at any frame rate.
      const f = lastFrame ? Math.min(4, (now - lastFrame) / (1000 / 60)) : 1;
      lastFrame = now;
      const y = window.scrollY;
      vel += ((y - lastY) / f - vel) * ease(0.2, f);
      lastY = y;
      pointer.x += (pointer.tx - pointer.x) * ease(0.05, f);
      pointer.y += (pointer.ty - pointer.y) * ease(0.05, f);
      const m = pick();
      dim += (m.dim - dim) * ease(0.08, f);
      // The chat panel covers the whole page on small screens (see components/chat).
      const covered = document.documentElement.classList.contains("chat-cover");
      if (scene && !m.rest && !covered) {
        // Lite tier: the full frame rate (60 at most) while something is moving, the shared 30 fps beat at rest.
        const moving = m.t !== shown.t || m.a !== shown.a || m.b !== shown.b || Math.abs(vel) > 0.5 || Math.abs(m.dim - dim) > 0.01 || now - stirred < 200;
        if (!lite || reduced || (moving ? now - lastDraw > 14 : slowTick(now))) {
          scene.setTheme(document.documentElement.dataset.theme === "light");
          scene.setMorph(m.a, m.b, m.t);
          scene.update(reduced ? 0 : (now - t0) / 1000, pointer.x, pointer.y, vel, dim, lastDraw ? Math.min(4, (now - lastDraw) / (1000 / 60)) : 1);
          lastDraw = now;
          [shown.a, shown.b, shown.t] = [m.a, m.b, m.t];
        }
      }
      // Behind a section's own panel (m.rest) or the open chat the loop keeps watching but draws nothing.
      if (!document.hidden && !reduced) raf = requestAnimationFrame(frame);
    };
    const kick = () => {
      stirred = performance.now();
      if (!raf) raf = requestAnimationFrame(frame);
    };

    const build = async () => {
      try {
        const probe = document.createElement("canvas");
        if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
        const { createWorldScene } = await import("@/components/world/world-scene");
        if (disposed) return;
        scene = await createWorldScene(cvs, small ? 7000 : 16000);
        if (disposed) {
          scene.dispose();
          return;
        }
        scene.resize(window.innerWidth, window.innerHeight);
        cvs.style.opacity = "1";
        kick();
      } catch {
        /* the page works without the world */
      }
    };
    // Once the page is ready, wait for a quiet moment so the first screen stays responsive.
    let idleId = 0;
    const start = onReady(() => {
      idleId = typeof requestIdleCallback === "function" ? requestIdleCallback(build, { timeout: 1200 }) : window.setTimeout(build, 200);
    });

    const onResize = () => {
      scene?.resize(window.innerWidth, window.innerHeight);
      kick();
    };
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onVis = () => !document.hidden && kick();
    const themeObserver = new MutationObserver(kick);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    window.addEventListener("resize", onResize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", kick, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    return () => {
      disposed = true;
      start();
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(idleId);
      else clearTimeout(idleId);
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", kick);
      document.removeEventListener("visibilitychange", onVis);
      themeObserver.disconnect();
      scene?.dispose();
    };
  }, []);

  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full opacity-0 transition-opacity duration-1000"
    />
  );
}
