"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useInView } from "@/hooks/use-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { useWebGL } from "@/hooks/use-webgl";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), {
  ssr: false,
  loading: () => null,
});

// Where each chapter takes over, as a share of the section's scroll.
const STARTS = [0, 0.24, 0.48, 0.8];
const chapterAt = (p) => STARTS.reduce((found, start, i) => (p >= start ? i : found), 0);
const smooth = (x, a, b) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/*
  The house watch, turned by the page: dial, profile, movement, then opened into its parts.
  The section is tall and the stage is sticky, so it is ordinary scrolling (no scroll-jacking);
  GSAP only reads progress. Without WebGL, or with reduced motion, four stills take the
  chapters instead, swapped without movement.
*/
export function ScrollFeature({ watch, chapters, stills }) {
  const section = useRef(null);
  const progress = useRef(0);
  const explode = useRef(0);
  const bar = useRef(null);
  const [chapter, setChapter] = useState(0);
  const [ready, setReady] = useState(false);
  const { inView, seen } = useInView(section);
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const live = webgl === true && !reduced;

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const trigger = ScrollTrigger.create({
      trigger: section.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const p = self.progress;
        progress.current = p;
        explode.current = smooth(p, 0.86, 0.98);
        if (bar.current) bar.current.style.transform = `scaleX(${p})`;
        setChapter((c) => {
          const next = chapterAt(p);
          return next === c ? c : next;
        });
      },
    });
    return () => trigger.kill();
  }, []);

  return (
    <section ref={section} aria-labelledby="feature-title" className="relative h-[340svh] border-t border-line lg:h-[420svh]">
      <div className="sticky top-0 grid h-[100svh] grid-rows-[minmax(0,1fr)_auto] overflow-hidden lg:grid-cols-12 lg:grid-rows-1">
        <div className="relative lg:order-2 lg:col-span-7">
          {stills.map((still, i) => (
            <Image
              key={still.src}
              src={still.src}
              alt={i === chapter ? still.alt : ""}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className={`object-contain p-6 pt-[calc(var(--header-h)+0.5rem)] ${reduced ? "" : "transition-opacity duration-700"} ${
                (live && ready) || i !== chapter ? "opacity-0" : "opacity-100"
              }`}
            />
          ))}
          {live && seen && (
            <WatchStage
              mode="scroll"
              appearance={watch.appearance}
              sizeMm={watch.caseDiameterMm}
              caption={watch.caption}
              explode={explode}
              progress={progress}
              active={inView}
              onReady={() => setTimeout(() => setReady(true), 250)}
              className={`!absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </div>

        <div className="relative z-10 flex flex-col justify-end border-t border-line bg-obsidian/90 px-[var(--gutter)] pb-8 pt-6 lg:order-1 lg:col-span-5 lg:justify-center lg:border-t-0 lg:bg-transparent lg:pl-[max(var(--gutter),calc((100vw-104rem)/2+var(--gutter)))] lg:pr-10">
          <p className="eyebrow text-gold">
            {watch.brand.name} · {watch.name}
          </p>
          <h2 id="feature-title" className="sr-only">
            The {watch.name}, chapter by chapter
          </h2>
          <ol className="relative mt-5 grid min-h-[13rem] sm:min-h-[12rem] lg:mt-8 lg:min-h-[19rem]">
            {chapters.map((c, i) => (
              <li
                key={c.title}
                aria-current={i === chapter ? "step" : undefined}
                className={`[grid-area:1/1] ${reduced ? "" : "transition-[opacity,translate] duration-700 ease-[var(--ease-lux)]"} ${
                  i === chapter ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
                }`}
              >
                <p className="num text-xs text-muted">
                  {String(i + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
                </p>
                <p className="display display-md mt-3 text-balance">{c.title}</p>
                <p className="mt-4 max-w-md text-sm text-ivory-dim sm:text-base">{c.text}</p>
                {c.facts && (
                  <dl className="mt-6 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 text-sm">
                    {c.facts.map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-muted">{k}</dt>
                        <dd className="mt-1">{v}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {c.link && (
                  <Link href={c.link.href} tabIndex={i === chapter ? undefined : -1} className="btn btn-outline btn-sm mt-7">
                    {c.link.label}
                  </Link>
                )}
              </li>
            ))}
          </ol>
          <div className="mt-8 h-px w-full max-w-md bg-line" aria-hidden>
            <div ref={bar} className="h-px origin-left scale-x-0 bg-gold" />
          </div>
        </div>
      </div>
    </section>
  );
}
