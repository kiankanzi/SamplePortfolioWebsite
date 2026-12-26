"use client";

import { useEffect, useRef, useState } from "react";
import type { ApproachScene } from "@/components/approach-scene";
import { Eyebrow } from "@/components/ui";
import { useT } from "@/components/i18n";
import { isLite, slowTick } from "@/lib/lite";
import { onReady } from "@/lib/ready";
import { clamp, easeOut, seg } from "@/lib/scroll";

/*
  04 Approach: the dark panel grows to fill the screen as it scrolls in (the transition),
  then stays pinned while a 3D scene plays the three steps of a project, scrubbed by
  scroll: submission, first-draft approval, final build. Text, status and progress move
  with it. Under reduced motion, or without WebGL, the steps are shown as three cards.
  While the panel fills the screen the particle world behind it rests (data-world-rest).
  On the lite tier the scene follows the scroll at the full frame rate and draws its idle
  float and orbit on the shared 30 fps beat.
*/
const STATUS = (p: number) =>
  p < 0.24 ? "RECEIVING" : p < 0.36 ? "RECEIVED" : p < 0.55 ? "IN REVIEW" : p < 0.68 ? "APPROVED" : p < 0.97 ? `BUILDING ${Math.round(seg(p, 0.68, 0.97) * 100)}%` : "LIVE";

export function Approach() {
  const t = useT();
  const steps = t.approach.steps;
  const dirRef = useRef(t.dir);
  useEffect(() => {
    dirRef.current = t.dir;
  }, [t.dir]);
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const status = useRef<HTMLSpanElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const sec = section.current;
    const pan = panel.current;
    const cvs = canvas.current;
    if (!sec || !pan || !cvs) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // After hydration (the server always renders the 3D version), switch to the cards.
      const id = requestAnimationFrame(() => setFallback(true));
      return () => cancelAnimationFrame(id);
    }

    let scene: ApproachScene | null = null;
    let loading = false;
    let disposed = false;
    let visible = false;
    let raf = 0;
    let p = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const t0 = performance.now();
    const lite = isLite();
    const last = { clip: "", status: "", p: -1, enter: -1, draw: 0 };

    const load = async () => {
      if (loading) return;
      loading = true;
      try {
        const probe = document.createElement("canvas");
        if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) throw new Error("no webgl");
        const { createApproachScene } = await import("@/components/approach-scene");
        if (disposed) return;
        const built = await createApproachScene(cvs);
        if (disposed) {
          built.dispose();
          return;
        }
        scene = built;
        const r = cvs.getBoundingClientRect();
        scene.resize(r.width, r.height);
        // One warm-up frame while off screen uploads everything, so the first visible frame is light.
        scene.update(0, 0, 0, 0, 0, dirRef.current === "ltr" ? -1 : 1);
      } catch {
        setFallback(true);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      // The transition: an inset, rounded panel grows to the full screen (and back).
      const enter = easeOut(clamp(1 - r.top / vh));
      const exit = easeOut(clamp(r.bottom / vh));
      const k = Math.min(enter, exit);
      const inset = (1 - k) * Math.min(window.innerWidth * 0.05, 64);
      // Fully open, the panel needs no clip, and without one it is not drawn through a mask every frame.
      const clip = k > 0.999 ? "" : `inset(${inset}px round ${(1 - k) * 28}px)`;
      if (clip !== last.clip) pan.style.clipPath = last.clip = clip;
      // Pinned progress through the three steps, eased for a smooth scrub.
      const target = clamp(-r.top / (r.height - vh));
      p += (target - p) * 0.14;
      if (Math.abs(target - p) < 0.0005) p = target;

      texts.current.forEach((el, i) => {
        if (!el) return;
        const a = i / 3;
        const b = (i + 1) / 3;
        const inK = i === 0 ? 1 : easeOut(seg(p, a - 0.02, a + 0.05));
        const outK = i === 2 ? 0 : easeOut(seg(p, b - 0.05, b + 0.01));
        el.style.opacity = String(inK * (1 - outK));
        el.style.transform = `translateY(${(1 - inK) * 40 - outK * 40}px)`;
        el.style.visibility = inK * (1 - outK) > 0.01 ? "visible" : "hidden";
      });
      bars.current.forEach((el, i) => el && (el.style.transform = `scaleX(${clamp(p * 3 - i)})`));
      // Only a new label touches the DOM: writing the same text again would still cost a layout.
      const label = STATUS(p);
      if (status.current && label !== last.status) status.current.textContent = last.status = label;

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      const scrubbing = p !== last.p || enter !== last.enter;
      if (!lite || (scrubbing ? now - last.draw > 14 : slowTick(now))) {
        scene?.update(p, (now - t0) / 1000, pointer.x, pointer.y, enter, dirRef.current === "ltr" ? -1 : 1);
        last.draw = now;
      }
      [last.p, last.enter] = [p, enter];
      if (visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      },
      { rootMargin: "10% 0px 10% 0px" },
    );
    io.observe(sec);
    // Build the scene in a quiet moment after the first screen has settled, so scrolling
    // never waits for it; arriving early (or a fast scroll) starts it a screen ahead.
    const pre = new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: "120% 0px 120% 0px" });
    pre.observe(sec);
    let early = 0;
    let earlyIdle = 0;
    const stopReady = onReady(() => {
      early = window.setTimeout(() => {
        earlyIdle = typeof requestIdleCallback === "function" ? requestIdleCallback(() => load(), { timeout: 3000 }) : window.setTimeout(load, 0);
      }, 1500);
    });

    const ro = new ResizeObserver(() => {
      const r = cvs.getBoundingClientRect();
      scene?.resize(r.width, r.height);
    });
    ro.observe(cvs);
    const onMove = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      disposed = true;
      stopReady();
      clearTimeout(early);
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(earlyIdle);
      else clearTimeout(earlyIdle);
      cancelAnimationFrame(raf);
      io.disconnect();
      pre.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene?.dispose();
    };
  }, []);

  // No Christmas decorations here (see <Festive>): the snow fades out while this section
  // holds the middle of the screen, and data-no-festive hides the ones inside it.
  useEffect(() => {
    const sec = section.current;
    if (!sec) return;
    const root = document.documentElement;
    const io = new IntersectionObserver(([e]) => root.classList.toggle("festive-off", e.isIntersecting), {
      rootMargin: "-50% 0px -50% 0px",
    });
    io.observe(sec);
    return () => {
      io.disconnect();
      root.classList.remove("festive-off");
    };
  }, [fallback]);

  if (fallback) {
    return (
      <section ref={section} data-no-festive="" data-world="stars" data-world-dim="0.6" data-label={t.approach.nav} aria-labelledby="approach-title" className="py-20 md:py-32">
        <div className="wrap">
          <Eyebrow index="04" label="Approach" />
          <h2 id="approach-title" className="display-l mt-5">
            {t.approach.title}
          </h2>
          <ol className="mt-10 grid gap-2 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.label} className="lg rounded-[var(--radius-stage)] p-6 md:p-8">
                <span className="tag text-muted">
                  0{i + 1} — {s.label}
                </span>
                <h3 className="mt-10 text-3xl font-medium">{s.title}</h3>
                <p className="mt-3 leading-7 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={section}
      data-no-festive=""
      data-world="stars"
      data-world-dim="0.3"
      data-world-rest=""
      data-label={t.approach.nav}
      aria-labelledby="approach-title"
      className="relative h-[320vh] md:h-[420vh]"
    >
      <div className="sticky top-0 h-svh">
        <div ref={panel} className="absolute inset-0 overflow-hidden bg-gradient-to-b from-void/85 via-void/75 to-void/85 shadow-[inset_0_1px_0_rgb(255_255_255/0.12),inset_0_0_0_1px_rgb(255_255_255/0.06)]">
          <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 h-full w-full" />

          <div className="wrap pointer-events-none relative flex h-full flex-col pt-24 pb-20 md:pt-28 md:pb-24">
            <div className="flex items-start justify-between gap-4">
              <div>
                <Eyebrow index="04" label="Approach" />
                <h2 id="approach-title" className="mt-4 text-xl font-medium md:text-2xl">
                  {t.approach.title}
                </h2>
              </div>
              <span className="tag lg flex items-center gap-2 rounded-full px-3 py-1.5 text-ink">
                <span className="size-1.5 animate-pulse rounded-full bg-live" />
                <span ref={status}>RECEIVING</span>
              </span>
            </div>

            {/* Step text: one block per step, scrubbed in and out with the scroll. */}
            <div className="relative mt-auto min-h-[13rem] md:mt-0 md:flex md:flex-1 md:items-center">
              {steps.map((s, i) => (
                <div
                  key={s.label}
                  ref={(el) => {
                    texts.current[i] = el;
                  }}
                  className="lg lg-strong absolute inset-x-0 bottom-0 max-w-md rounded-[var(--radius-stage)] p-5 md:inset-x-auto md:top-1/2 md:bottom-auto md:-translate-y-1/2 md:p-7 md:[inset-inline-start:0]"
                  style={{ opacity: i === 0 ? 1 : 0 }}
                >
                  <p className="tag text-accent-bright">
                    STEP 0{i + 1} — {s.label}
                  </p>
                  <h3 className="mt-3 text-[clamp(2.2rem,4.4vw,4.75rem)] leading-[1.15] font-medium">{s.title}</h3>
                  <p className="mt-4 max-w-sm leading-7 text-muted md:text-lg md:leading-8">{s.text}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2" dir="ltr">
              {steps.map((s, i) => (
                <div key={s.label}>
                  <span className="block h-px overflow-hidden bg-over/15">
                    <span
                      ref={(el) => {
                        bars.current[i] = el;
                      }}
                      className="block h-full origin-left bg-gradient-to-r from-white to-accent-bright"
                      style={{ transform: "scaleX(0)" }}
                    />
                  </span>
                  <span className="tag mt-2 block text-left text-muted">
                    0{i + 1} <span className="max-sm:hidden">{s.label}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
