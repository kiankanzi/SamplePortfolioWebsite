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
  Opening frame: the house watch, lit like a studio photograph on warm linen. A still render paints first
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
      {/* The watch stands in a pool of light that falls away into the page; the cropped bracelet dissolves with it. */}
      <div className="stage stage-fade relative mt-[var(--header-h)] aspect-[4/5] max-h-[64svh] w-full sm:aspect-[5/4] lg:absolute lg:inset-y-0 lg:right-0 lg:mt-0 lg:aspect-auto lg:max-h-none lg:w-[58%]">
        {/* Below the fixed header on desktop; the still and the live model share this box, so they line up when they crossfade. */}
        <div className="absolute inset-0 lg:top-[var(--header-h)]">
        <Image
          src="/editorial/hero.webp"
          alt={`${watch.brand.name} ${watch.name}, rendered in the studio`}
          fill
          priority
          fetchPriority="high"
          sizes="(min-width: 1024px) 58vw, 100vw"
          className={`object-contain object-bottom transition-opacity duration-400 ${ready ? "opacity-0" : "opacity-100"}`}
        />
        {live && (
          <WatchStage
            mode="hero"
            appearance={watch.appearance}
            sizeMm={watch.caseDiameterMm}
            caption={watch.caption}
            active={inView}
            onReady={() => setTimeout(() => setReady(true), 250)}
            className={`!absolute inset-0 transition-opacity duration-400 ${ready ? "opacity-100" : "opacity-0"}`}
          />
        )}
        </div>
        <Link
          href={`/watches/${watch.slug}`}
          className="absolute bottom-5 left-5 z-10 hidden rounded-control bg-paper/80 px-3.5 py-2 text-sm text-ink-soft backdrop-blur-sm transition-colors hover:text-ink sm:block lg:bottom-8 lg:left-auto lg:right-[var(--gutter)]"
        >
          Pictured: {watch.brand.name} {watch.name}
        </Link>
      </div>

      <div className="shell relative z-10 grid items-center lg:min-h-[100svh] lg:grid-cols-12">
        <div className="pb-16 pt-6 sm:py-16 lg:col-span-5 lg:pb-16 lg:pt-[calc(var(--header-h)+3rem)]">
          <p className="eyebrow animate-fade-up text-stone">Fine watches, explained</p>
          <h1 id="hero-title" className="display display-xl mt-5 animate-fade-up text-balance [animation-delay:60ms]">
            <span className="block">Time,</span>
            <span className="block">taken apart.</span>
          </h1>
          <p className="lede mt-7 max-w-md animate-fade-up text-pretty [animation-delay:120ms]">
            Twelve maisons and ninety-six references, each one shown to its last screw. Open the case, follow the energy from mainspring to hands, then choose the watch.
          </p>
          <div className="mt-10 flex animate-fade-up flex-wrap gap-3 max-xs:[&>a]:w-full [animation-delay:180ms]">
            <Link href="/watches" className="btn btn-primary">
              Explore the watches
            </Link>
            <Link href="/anatomy" className="btn btn-outline">
              Open the anatomy
            </Link>
          </div>
          <dl className="mt-14 flex max-w-md animate-fade-up gap-10 sm:gap-14 [animation-delay:240ms]">
            {stats.map(([label, value]) => (
              <div key={label}>
                <dd className="num font-display text-3xl font-light leading-none">{value}</dd>
                <dt className="mt-2 text-sm text-stone">{label}</dt>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
