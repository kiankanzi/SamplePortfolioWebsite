"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useInView } from "@/hooks/use-in-view";
import { useWebGL } from "@/hooks/use-webgl";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), {
  ssr: false,
  loading: () => null,
});

// Skip the live model on data-saver connections and small, low-memory devices: the still is identical at rest.
function prefersStill() {
  const c = navigator.connection;
  if (c?.saveData) return true;
  if (/(^|-)2g$/.test(c?.effectiveType ?? "")) return true;
  return (navigator.deviceMemory ?? 8) < 4;
}

/*
  Opening frame: the house watch, lit like a studio photograph. A still render paints first
  (it is the LCP image), then the live model fades in over it once the browser is idle.
*/
export function HomeHero({ watch, stats }) {
  const root = useRef(null);
  const { inView } = useInView(root);
  const webgl = useWebGL();
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!webgl || prefersStill()) return;
    const start = () => setLive(true);
    if ("requestIdleCallback" in window) {
      const id = requestIdleCallback(start, { timeout: 2500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(start, 1200);
    return () => clearTimeout(id);
  }, [webgl]);

  return (
    <section ref={root} aria-labelledby="hero-title" className="relative isolate overflow-hidden">
      <div className="shell grid min-h-[100svh] grid-cols-1 items-center gap-y-6 pb-24 pt-[calc(var(--header-h)+1rem)] lg:h-[100svh] lg:min-h-[40rem] lg:grid-cols-12 lg:pb-20">
        <div className="relative z-10 order-2 lg:order-1 lg:col-span-5">
          <p className="eyebrow animate-fade-up text-gold">Fine watches, explained</p>
          <h1 id="hero-title" className="display display-xl mt-6 animate-fade-up text-balance [animation-delay:120ms]">
            Time,
            <br />
            taken apart.
          </h1>
          <p className="lede mt-7 max-w-md animate-fade-up text-pretty [animation-delay:240ms]">
            Twelve maisons and ninety-six references, each one shown to its last screw. Open the case, follow the energy from mainspring to hands, then choose the watch.
          </p>
          <div className="mt-10 flex animate-fade-up flex-wrap gap-3 [animation-delay:360ms]">
            <Link href="/watches" className="btn btn-primary">
              Explore the watches
            </Link>
            <Link href="/anatomy" className="btn btn-outline">
              Open the anatomy
            </Link>
          </div>
        </div>

        <div className="relative order-1 mx-auto aspect-[4/5] h-[min(50svh,30rem)] max-w-full lg:order-2 lg:col-span-7 lg:h-full lg:max-h-none">
          <Image
            src="/editorial/hero.webp"
            alt={`${watch.brand.name} ${watch.name}, rendered in the studio`}
            fill
            priority
            fetchPriority="high"
            sizes="(min-width: 1024px) 55vw, 100vw"
            className={`object-contain transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}
          />
          {live && (
            <WatchStage
              mode="hero"
              appearance={watch.appearance}
              sizeMm={watch.caseDiameterMm}
              caption={watch.caption}
              active={inView}
              onReady={() => setTimeout(() => setReady(true), 250)}
              className={`!absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
            />
          )}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 border-t border-line">
        <div className="shell flex items-center justify-between gap-6 py-5 text-xs text-muted">
          <dl className="flex gap-6 sm:gap-10">
            {stats.map(([label, value]) => (
              <div key={label} className="flex items-baseline gap-2">
                <dt className="sr-only">{label}</dt>
                <dd className="num font-display text-lg text-ivory">{value}</dd>
                <span aria-hidden>{label}</span>
              </div>
            ))}
          </dl>
          <Link href={`/watches/${watch.slug}`} className="link hidden hover:text-ivory sm:inline">
            {watch.brand.name} {watch.name}
          </Link>
        </div>
      </div>
    </section>
  );
}
