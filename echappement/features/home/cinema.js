"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useInView } from "@/hooks/use-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useWebGL } from "@/hooks/use-webgl";
import { SCENES, sceneAt } from "@/features/watch3d/cinema-shots";
import { PARTS } from "@/features/watch3d/parts";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), {
  ssr: false,
  loading: () => null,
});

// Skip the live model on data-saver connections and small, low-memory devices.
function prefersStill() {
  const c = navigator.connection;
  if (c?.saveData) return true;
  if (/(^|-)2g$/.test(c?.effectiveType ?? "")) return true;
  return (navigator.deviceMemory ?? 8) < 4;
}

// Which side of the part its name stands on, and how long the line is, so no two names meet.
const LABELS = {
  crystal: ["up", 34],
  bezel: ["down", 34],
  hands: ["up", 118],
  dial: ["down", 146],
  case: ["up", 42],
  crown: ["up", 34],
  movement: ["down", 96],
  gearTrain: ["down", 96],
  balance: ["down", 152],
  caseBack: ["down", 12],
};
const LABELLED = PARTS.map((p, i) => ({ ...p, number: i + 1 }))
  .filter((p) => LABELS[p.key])
  .map((p) => ({ ...p, side: LABELS[p.key][0], line: LABELS[p.key][1] }));
// Where each scene's text sits, so it never covers the watch (see the frames in cinema-shots.js).
const PLACE = ["", "lg:justify-self-start", "lg:justify-self-start", "lg:justify-self-end", "lg:justify-self-start lg:!self-end lg:pb-24"];

/*
  The opening film. It begins as the homepage's hero: text on paper, the house watch on a lit
  linen panel. As the page scrolls the panel opens to fill the screen. A still render paints
  first (it is the LCP image), then the live watch fades in over it in exactly the same pose.
  Scrolling plays the film: dial, profile, movement, every part in the air, and back together.

  The section is tall and its stage is sticky, so this is ordinary scrolling: the page is never
  held or hijacked, and GSAP ScrollTrigger only reports progress. Without WebGL, on data-saver,
  or with reduced motion, still renders take the scenes instead.
*/
export function Cinema({ watch, stats, chapters, stills }) {
  const section = useRef(null);
  const progress = useRef(0);
  const explode = useRef(0);
  const labels = useRef({});
  const rail = useRef(null);
  const [scene, setScene] = useState(0);
  const [awake, setAwake] = useState(false);
  const [ready, setReady] = useState(false);
  const { inView } = useInView(section, { rootMargin: "0px" });
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const live = awake && webgl === true && !reduced;
  const name = `${watch.brand.name} ${watch.name}`;

  // The 3D bundle waits until the page has painted and the browser is idle.
  useEffect(() => {
    if (!webgl || prefersStill()) return;
    const start = () => setAwake(true);
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(start, { timeout: 2500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1200);
    return () => clearTimeout(id);
  }, [webgl]);

  useEffect(() => {
    let trigger;
    let cancelled = false;
    Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([{ default: gsap }, { ScrollTrigger }]) => {
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const update = (self) => {
        progress.current = self.progress;
        if (rail.current) rail.current.style.transform = `scaleY(${self.progress})`;
        const next = sceneAt(self.progress);
        setScene((s) => (s === next ? s : next));
      };
      trigger = ScrollTrigger.create({ trigger: section.current, start: "top top", end: "bottom bottom", onUpdate: update, onRefresh: update });
    });
    return () => {
      cancelled = true;
      trigger?.kill();
    };
  }, []);

  const goTo = (i) => {
    const el = section.current;
    const top = el.getBoundingClientRect().top + window.scrollY + SCENES[i].mid * (el.offsetHeight - window.innerHeight);
    if (window.__lenis) window.__lenis.scrollTo(top, { duration: 1.6 });
    else window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
  };

  const text = (i) =>
    `[grid-area:1/1] self-end lg:self-center transition-[opacity,transform] ${reduced ? "duration-0" : "duration-400"} ease-lux ${
      scene === i ? "opacity-100" : `pointer-events-none opacity-0 ${scene > i || scene === -1 ? "" : "translate-y-6"}`
    } ${PLACE[i]}`;

  return (
    <section ref={section} aria-labelledby="hero-title" className="film relative h-[560svh] lg:h-[640svh]">
      <div className="sticky top-0 isolate h-[100svh] overflow-hidden">
        {/* A pool of light behind the watch, without a frame. It widens as the film begins (styles/motion.css). */}
        <div aria-hidden className="film-room absolute inset-0 -z-20" />
        {/* Stage */}
        <div className="absolute inset-0 -z-10" aria-hidden={live && ready ? true : undefined}>
          {/* Same pose, size and position as the first shot, in both framings. */}
          <div
            className={`absolute left-1/2 top-[31.5%] aspect-[4/5] h-[53.1%] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-400 landscape:left-[70%] landscape:top-1/2 landscape:h-full ${
              (live && ready) || scene > 0 ? "opacity-0" : "opacity-100"
            }`}
          >
            <Image src="/editorial/hero.webp" alt={`${name}, rendered in the studio`} fill priority fetchPriority="high" sizes="(orientation: landscape) 80vh, 55vh" className="object-contain" />
          </div>
          {/* Stills for the later scenes, only fetched when there is no live model to show them. */}
          {(webgl === false || reduced) &&
            stills.map((still, i) => (
              <Image
                key={still.src}
                src={still.src}
                alt={scene === i + 1 ? still.alt : ""}
                fill
                sizes="(min-width: 1024px) 58vw, 100vw"
                className={`!inset-y-auto !top-[var(--header-h)] !h-[52%] object-contain lg:!top-[8%] lg:!h-[84%] lg:!w-[58%] ${i === 2 ? "lg:!left-0" : "lg:!left-[42%]"} ${
                  reduced ? "" : "transition-opacity duration-400"
                } ${scene === i + 1 ? "opacity-100" : "opacity-0"}`}
              />
            ))}
          {live && (
            <WatchStage
              mode="cinema"
              appearance={watch.appearance}
              sizeMm={watch.caseDiameterMm}
              caption={watch.caption}
              explode={explode}
              progress={progress}
              labels={labels}
              windFrom={{ h: 10, m: 9 }}
              active={inView}
              onReady={() => setTimeout(() => setReady(true), 250)}
              className={`!absolute inset-0 !touch-pan-y transition-opacity duration-400 ${ready ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </div>
        {/* Phones: the text sits on a floor of paper. */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[60%] bg-linear-to-t from-paper from-80% to-paper/0 landscape:hidden" />

        {/* Names of the parts, carried by the parts themselves. */}
        <div aria-hidden className={`absolute inset-0 -z-10 transition-opacity duration-300 ${scene === 4 && live ? "opacity-100" : "opacity-0"}`}>
          {LABELLED.map((p) => (
            <div
              key={p.key}
              ref={(el) => {
                labels.current[p.key] = el;
              }}
              data-side={p.side}
              className="group absolute left-0 top-0 hidden opacity-0 transition-opacity duration-300 data-on:opacity-100 lg:block"
            >
              <span className="absolute left-0 w-px bg-linear-to-t from-ink/70 to-ink/20 group-data-[side=down]:top-0 group-data-[side=up]:bottom-0" style={{ height: p.line }} />
              <span
                className="absolute left-0 flex -translate-x-1/2 items-baseline gap-2 whitespace-nowrap text-sm text-ink"
                style={{ [p.side === "down" ? "top" : "bottom"]: p.line + 6 }}
              >
                <span className="num text-xs text-stone">{String(p.number).padStart(2, "0")}</span>
                {p.name}
              </span>
            </div>
          ))}
        </div>

        <div className="shell grid h-full grid-cols-1 pb-24 pt-[calc(var(--header-h)+1rem)]">
          {/* Scene 0: the title */}
          <div className={text(0)}>
            <p className="eyebrow text-stone">Fine watches, explained</p>
            <h1 id="hero-title" className="display display-xl words-rise mt-4 lg:mt-5" style={{ "--at": "120ms" }}>
              {["Time,", "taken", "apart."].map((w, i) => (
                <span key={w}>
                  <span className="w" style={{ "--i": i * 1.6 }}>
                    <span>{w}</span>
                  </span>
                  {i === 0 ? <br /> : null}{" "}
                </span>
              ))}
            </h1>
            <p className="lede mt-6 max-w-md animate-fade-up text-pretty [animation-delay:420ms]">
              Twelve maisons, ninety-six references, each one shown to its last screw. Scroll to open the case.
            </p>
            <div className="mt-8 flex animate-fade-up flex-wrap gap-3 [animation-delay:520ms]">
              <Link href="/watches" tabIndex={scene === 0 ? undefined : -1} className="btn btn-primary">
                Explore the watches
              </Link>
              <Link href="/design" tabIndex={scene === 0 ? undefined : -1} className="btn btn-outline max-sm:hidden">
                Design your own
              </Link>
            </div>
          </div>

          {/* Scenes 1–4 */}
          {chapters.map((c, i) => (
            <div key={c.title} className={`${text(i + 1)} max-w-md`}>
              <p className="eyebrow text-stone">
                {watch.brand.name} · {watch.name}
              </p>
              <h2 className="display display-md mt-4 text-balance lg:mt-6">{c.title}</h2>
              <p className="mt-4 text-sm text-ink-soft sm:text-base lg:mt-6">{c.text}</p>
              {c.facts && (
                <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-4 text-sm lg:mt-8 lg:pt-5">
                  {c.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-stone">{k}</dt>
                      <dd className="mt-1">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {c.link && (
                <Link href={c.link.href} tabIndex={scene === i + 1 ? undefined : -1} className="btn btn-outline btn-sm mt-6">
                  {c.link.label}
                </Link>
              )}
            </div>
          ))}
        </div>

        {/* Floor: facts and the cue to scroll, only under the title */}
        <div className={`absolute inset-x-0 bottom-0 transition-opacity duration-300 ${scene === 0 ? "opacity-100" : "pointer-events-none opacity-0"}`}>
          <div className="shell flex items-center justify-between gap-6 border-t border-line py-5 text-xs text-stone lg:justify-start lg:gap-16">
            <dl className="flex gap-6 sm:gap-10">
              {stats.map(([label, value], i) => (
                <div key={label} className={`flex items-baseline gap-2 ${i === 2 ? "max-sm:hidden" : ""}`}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="num font-display text-lg leading-none text-ink">{value}</dd>
                  <span aria-hidden>{label}</span>
                </div>
              ))}
            </dl>
            <button type="button" onClick={() => goTo(1)} tabIndex={scene === 0 ? undefined : -1} className="scroll-cue eyebrow -my-3 flex items-center gap-4 py-3 text-ink-soft hover:text-ink">
              Scroll
              <span aria-hidden className="relative block h-8 w-px overflow-hidden bg-line-strong">
                <span className="absolute inset-0 bg-brass" />
              </span>
            </button>
          </div>
        </div>

        {/* Chapter rail */}
        <nav aria-label="Film chapters" className="absolute right-[calc(var(--gutter)/2)] top-1/2 hidden -translate-y-1/2 lg:block">
          <span aria-hidden className="absolute bottom-4 right-0 top-4 w-px bg-line">
            <span ref={rail} className="block h-full w-px origin-top bg-brass" style={{ transform: "scaleY(0)" }} />
          </span>
          <ol>
            {["Opening", "Dial", "Case", "Movement", "Components"].map((label, i) => (
              <li key={label}>
                <button type="button" onClick={() => goTo(i)} aria-current={scene === i ? "step" : undefined} className="group flex h-11 w-full items-center justify-end gap-3 pl-6">
                  <span className={`text-xs transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 opacity-0 ${scene === i ? "text-ink" : "text-ink-soft"}`}>{label}</span>
                  <span aria-hidden className={`block h-px transition-[width,background-color] duration-300 ${scene === i ? "w-5 bg-brass" : "w-2.5 bg-stone"}`} />
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}
