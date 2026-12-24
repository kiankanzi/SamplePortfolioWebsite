"use client";

import { useRef } from "react";
import Image from "next/image";
import { WarmLink } from "@/components/ui/warm-link";

/*
  Collections pass sideways while the page is scrolled down. CSS does the moving (.travel in
  styles/motion.css); on phones, with reduced motion, or in a browser without scroll timelines
  it is an ordinary strip to swipe.
*/
export function CollectionGallery({ title, collections }) {
  const box = useRef(null);
  const strip = useRef(null);

  // Tabbing to a card that is still off screen scrolls the page to where the strip shows it.
  const onFocus = (e) => {
    const card = e.target.closest("li");
    if (!card || !e.target.matches(":focus-visible") || getComputedStyle(strip.current).animationName === "none") return;
    const rail = strip.current.parentElement;
    rail.scrollLeft = 0;
    const travel = strip.current.scrollWidth - rail.clientWidth;
    const at = Math.min(1, Math.max(0, (card.offsetLeft - rail.clientWidth * 0.3) / travel));
    const top = box.current.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + at * (box.current.offsetHeight - window.innerHeight), behavior: "instant" });
  };

  return (
    <div ref={box} className="travel">
      <div className="travel-stage">
        <div className="shell w-full">{title}</div>
        <div className="travel-rail no-scrollbar mt-10 lg:mt-12">
          <ul ref={strip} onFocus={onFocus} className="travel-strip flex w-max gap-4 px-[var(--gutter)] lg:gap-6">
            {collections.map((c) => (
              <li key={c.slug} className="w-[74vw] max-w-[24rem] shrink-0 snap-start lg:w-[min(48svh,32vw)] lg:max-w-none">
                <WarmLink href={`/collections/${c.slug}`} className="group block">
                  <span className="tile relative block aspect-[4/5] overflow-hidden">
                    {(c.image ?? c.fallback) && <Image src={c.image ?? c.fallback} alt="" fill sizes="(min-width: 1024px) 62vw, 130vw" className={`${c.image ? "object-cover object-[80%_50%]" : "object-contain"} transition-transform duration-[1.4s] ease-[var(--ease-lux)] group-hover:scale-[1.04]`} />}
                  </span>
                  <span className="mt-4 flex items-baseline justify-between gap-4">
                    <span className="font-display text-2xl leading-tight transition-colors duration-300 group-hover:text-brass lg:text-3xl">{c.name}</span>
                    <span className="num text-sm text-stone">{c.count}</span>
                  </span>
                </WarmLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
