"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useInView } from "@/hooks/use-in-view";

/*
  The house watch in four chapters: dial, profile, movement, then opened into its parts. The
  section is tall and the stage is sticky, so it is ordinary scrolling (no scroll-jacking).
  Four studio stills crossfade as the page moves; the live model waits in the 3D atelier, one
  link away. The scroll position is only read while the section is near the screen.
*/
export function ScrollFeature({ watch, chapters, stills }) {
  const section = useRef(null);
  const bar = useRef(null);
  const [chapter, setChapter] = useState(0);
  const { inView } = useInView(section);
  const count = chapters.length;

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (!section.current) return; // leaving the page
      const rect = section.current.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -rect.top / (rect.height - window.innerHeight)));
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      setChapter(Math.min(count - 1, Math.floor(p * count)));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [inView, count]);

  return (
    <section ref={section} aria-labelledby="feature-title" className="relative h-[260svh] lg:h-[320svh]">
      <div className="sticky top-0 grid h-[100svh] grid-rows-[minmax(0,1fr)_auto] overflow-hidden lg:grid-cols-12 lg:grid-rows-1">
        <div className="stage relative lg:order-2 lg:col-span-7">
          {stills.map((still, i) => (
            <Image
              key={still.src}
              src={still.src}
              alt={i === chapter ? still.alt : ""}
              fill
              sizes="(min-width: 1024px) 58vw, 100vw"
              className={`feature-still object-contain object-bottom px-6 pt-[calc(var(--header-h)+0.5rem)] transition-[opacity,scale] duration-400 ease-soft ${i === chapter ? "scale-100 opacity-100" : "scale-[0.985] opacity-0"}`}
            />
          ))}
        </div>

        <div className="relative z-10 flex flex-col justify-end px-[var(--gutter)] pb-8 pt-6 lg:order-1 lg:col-span-5 lg:justify-center lg:pl-[max(var(--gutter),calc((100vw-104rem)/2+var(--gutter)))] lg:pr-10">
          <p className="eyebrow text-stone">
            {watch.brand.name} {watch.name}
          </p>
          <h2 id="feature-title" className="sr-only">
            The {watch.name}, chapter by chapter
          </h2>
          <ol className="relative mt-5 grid min-h-[13rem] sm:min-h-[12rem] lg:mt-8 lg:min-h-[19rem]">
            {chapters.map((c, i) => (
              <li
                key={c.title}
                aria-current={i === chapter ? "step" : undefined}
                className={`[grid-area:1/1] transition-[opacity,translate] ease-lux ${
                  i === chapter ? "translate-y-0 opacity-100 delay-100 duration-400" : "pointer-events-none translate-y-2 opacity-0 duration-200"
                }`}
              >
                <p className="num text-sm text-stone">
                  {i + 1} of {chapters.length}
                </p>
                <p className="display display-md mt-3 text-balance">{c.title}</p>
                <p className="mt-4 max-w-md text-sm text-ink-soft sm:text-base">{c.text}</p>
                {c.facts && (
                  <dl className="mt-6 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 text-sm">
                    {c.facts.map(([k, v]) => (
                      <div key={k}>
                        <dt className="text-xs text-stone">{k}</dt>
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
          <div className="mt-8 h-0.5 w-full max-w-md overflow-hidden rounded-full bg-line" aria-hidden>
            <div ref={bar} className="h-full origin-left bg-brass" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </section>
  );
}
