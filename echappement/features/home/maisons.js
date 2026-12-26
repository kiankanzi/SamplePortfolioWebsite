"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { WarmLink } from "@/components/ui/warm-link";
import { More } from "./parts";

/*
  The houses as one line of names that runs off the right edge. It is an ordinary scrolling
  strip: a finger, a trackpad, the arrow keys, the two buttons or a mouse held down all move it.
*/
export function Maisons({ brands }) {
  const strip = useRef(null);
  const [ends, setEnds] = useState({ start: true, end: false });
  const drag = useRef(null);

  useEffect(() => {
    // Which end is in view, from the first and last names. Nothing listens to the scrolling itself.
    const items = strip.current.querySelectorAll("li");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) setEnds((s) => ({ ...s, [e.target === items[0] ? "start" : "end"]: e.intersectionRatio > 0.95 }));
      },
      { root: strip.current, threshold: [0, 0.96] },
    );
    io.observe(items[0]);
    io.observe(items[items.length - 1]);
    return () => io.disconnect();
  }, []);

  const move = (dir) => strip.current.scrollBy({ left: dir * strip.current.clientWidth * 0.7, behavior: "smooth" });
  const onPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button === 0) drag.current = { x: e.clientX, left: strip.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.x) < 6) return;
    if (!d.moved) strip.current.setPointerCapture(e.pointerId);
    d.moved = true;
    strip.current.scrollLeft = d.left - (e.clientX - d.x);
  };
  // The click that ends a drag must not open the house under the pointer.
  const onClickCapture = (e) => {
    if (drag.current?.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
    drag.current = null;
  };

  return (
    <section aria-labelledby="maisons-title" className="py-16 lg:py-24">
      <div className="shell flex items-center justify-between gap-6">
        <h2 id="maisons-title" className="kicker text-stone">
          The maisons
        </h2>
        <div className="flex items-center gap-1">
          <More href="/brands" className="mr-3">
            All {brands.length}
          </More>
          <button type="button" onClick={() => move(-1)} disabled={ends.start} aria-label="Earlier maisons" className="icon-btn border border-line-strong disabled:opacity-35 max-sm:hidden">
            <ArrowLeft className="size-4" strokeWidth={1.4} aria-hidden />
          </button>
          <button type="button" onClick={() => move(1)} disabled={ends.end} aria-label="More maisons" className="icon-btn border border-line-strong disabled:opacity-35 max-sm:hidden">
            <ArrowRight className="size-4" strokeWidth={1.4} aria-hidden />
          </button>
        </div>
      </div>
      <ul
        ref={strip}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={() => drag.current && !drag.current.moved && (drag.current = null)}
        onPointerLeave={() => drag.current && !drag.current.moved && (drag.current = null)}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()}
        className="maison-strip no-scrollbar mt-8 flex overflow-x-auto overscroll-x-contain border-y border-line lg:mt-10"
      >
        {brands.map((b) => (
          <li key={b.slug} className="shrink-0 border-r border-line last:border-r-0">
            <WarmLink href={`/brands/${b.slug}`} draggable={false} className="group flex h-full flex-col justify-between gap-10 px-7 py-8 select-none lg:gap-16 lg:px-12 lg:py-10">
              <span className="whitespace-nowrap font-display text-4xl leading-none transition-colors duration-300 group-hover:text-brass lg:text-[3.5rem]">{b.name}</span>
              <span className="flex justify-between gap-8 text-sm text-stone">
                <span>{b.city ?? b.country}</span>
                <span className="num">{b.founded}</span>
              </span>
            </WarmLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
