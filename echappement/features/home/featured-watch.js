"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { Box, X } from "lucide-react";
import { useInView } from "@/hooks/use-in-view";
import { hasWebGL } from "@/hooks/use-webgl";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), { ssr: false, loading: () => null });

/*
  The featured watch in four chapters. On wide screens the picture stays beside the text and
  changes with the chapter being read; on phones every chapter simply has its own picture. The
  pictures are studio renders, so reading costs nothing but images. The live model is the
  visitor's choice: it is downloaded and drawn only after "Turn it in 3D", once per page.
*/
export function FeaturedWatch({ watch, chapters }) {
  const [chapter, setChapter] = useState(0);
  const [reached, setReached] = useState(0); // later pictures download as the reader gets near them
  const list = useRef(null);

  useEffect(() => {
    // The chapter being read is the last one whose top has passed the middle of the screen. The
    // observed area reaches far above the window, so a fast flick cannot jump over a chapter.
    const passed = new Set();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) passed[e.isIntersecting ? "add" : "delete"](Number(e.target.dataset.chapter));
        const i = Math.max(0, ...passed);
        setChapter(i);
        setReached((r) => Math.max(r, i));
      },
      { rootMargin: "100000px 0px -50% 0px" },
    );
    list.current.querySelectorAll("[data-chapter]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="featured" aria-labelledby="featured-title" className="shell scroll-mt-0 pb-20 pt-4 sm:pb-32 lg:pb-32 lg:pt-0">
      <div className="lg:grid lg:grid-cols-12 lg:gap-16">
        <div className="hidden lg:col-span-7 lg:block">
          <div className="sticky top-[var(--header-h)] h-[calc(100svh-var(--header-h))] py-8">
            <Stage watch={watch} className="h-full">
              {chapters.map((c, i) =>
                i <= reached + 1 ? (
                  <Image
                    key={c.title}
                    src={c.image}
                    alt={chapter === i ? c.alt : ""}
                    fill
                    sizes="58vw"
                    className={`${c.whole ? "object-contain" : "object-cover"} transition-opacity duration-400 ease-soft ${chapter === i ? "opacity-100" : "opacity-0"}`}
                  />
                ) : null,
              )}
            </Stage>
          </div>
        </div>
        <div ref={list} className="lg:col-span-5">
          {chapters.map((c, i) => (
            <div key={c.title} data-chapter={i} className="flex flex-col justify-center max-lg:mt-16 max-lg:first:mt-0 lg:min-h-[82svh]">
              {i === 0 ? (
                <Stage watch={watch} className="mb-8 aspect-[4/5] sm:aspect-square lg:hidden">
                  <Image src={c.image} alt={c.alt} fill sizes="92vw" className={c.whole ? "object-contain" : "object-cover"} />
                </Stage>
              ) : (
                <div className="tile relative mb-8 aspect-[4/5] sm:aspect-square lg:hidden">
                  <Image src={c.image} alt={c.alt} fill sizes="92vw" className={c.whole ? "object-contain" : "object-cover"} />
                </div>
              )}
              {i === 0 && (
                <h2 id="featured-title" className="eyebrow text-stone">
                  <Link href={`/watches/${watch.slug}`} className="link hover:text-ink">
                    {watch.brand.name} {watch.name}
                  </Link>
                </h2>
              )}
              <h3 className="display display-md mt-4 text-balance">{c.title}</h3>
              <p className="mt-5 max-w-md text-ink-soft">{c.text}</p>
              {c.facts && (
                <dl className="mt-7 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 text-sm">
                  {c.facts.map(([k, v]) => (
                    <div key={k}>
                      <dt className="text-xs text-stone">{k}</dt>
                      <dd className="mt-1">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {c.link && (
                <Link href={c.link.href} className="btn btn-outline btn-sm mt-7 self-start">
                  {c.link.label}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// The still pictures, and in the same frame the live model for whoever asks for it.
function Stage({ watch, className, children }) {
  const box = useRef(null);
  const explode = useRef(0);
  const [view, setView] = useState("still"); // "still" | "live" | "unavailable"
  const [ready, setReady] = useState(false);
  const { inView } = useInView(box, { rootMargin: "0px" });
  const live = view === "live";
  const toggle = () => {
    setReady(false);
    setView(live ? "still" : hasWebGL() ? "live" : "unavailable");
  };
  return (
    <div ref={box} className={`tile relative ${className}`}>
      <div aria-hidden={live && ready ? true : undefined} className={`absolute inset-0 transition-opacity duration-400 ${live && ready ? "opacity-0" : ""}`}>
        {children}
      </div>
      {live && (
        <WatchStage
          mode="product"
          appearance={watch.appearance}
          sizeMm={watch.caseDiameterMm}
          caption={watch.caption}
          explode={explode}
          zoom={false}
          active={inView}
          onReady={() => setReady(true)}
          className={`!absolute inset-0 cursor-grab transition-opacity duration-400 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`}
        />
      )}
      {view === "unavailable" ? (
        <p role="status" className="absolute inset-x-4 bottom-4 text-center text-sm text-ink-soft">3D is switched off in this browser.</p>
      ) : (
        <button type="button" onClick={toggle} aria-pressed={live} className="btn btn-outline btn-sm !absolute bottom-4 right-4 !bg-paper">
          {live ? <X className="size-4" strokeWidth={1.4} aria-hidden /> : <Box className="size-4" strokeWidth={1.4} aria-hidden />}
          {live ? (ready ? "Close 3D" : "Preparing…") : "Turn it in 3D"}
        </button>
      )}
    </div>
  );
}
