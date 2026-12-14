"use client";

import { useEffect, useRef } from "react";
import { Eyebrow } from "@/components/ui";
import { manifesto } from "@/lib/content";

/*
  The dark, immersive moment (after lusion.co): an inset rounded panel grows to fill the
  screen as it scrolls in, the header turns light, and the statement lights up word by
  word while the section is pinned. Under reduced motion it is a plain dark block.
*/
export function Manifesto() {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const words = manifesto.split(" ");

  useEffect(() => {
    const sec = section.current;
    const pan = panel.current;
    if (!sec || !pan) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      sec.dataset.static = "";
      return;
    }
    const spans = [...sec.querySelectorAll<HTMLElement>("[data-word]")];
    let raf = 0;

    const update = () => {
      raf = 0;
      const r = sec.getBoundingClientRect();
      const vh = window.innerHeight;
      // Entry: 0 when the section's top reaches the bottom of the screen, 1 when it reaches the top.
      const e = Math.min(1, Math.max(0, 1 - r.top / vh));
      const ease = 1 - Math.pow(1 - e, 3);
      const inset = (1 - ease) * Math.min(window.innerWidth * 0.05, 64);
      pan.style.clipPath = `inset(${inset}px round ${(1 - ease) * 28}px)`;
      pan.style.transform = `scale(${0.94 + 0.06 * ease})`;
      // Words light up one after another: across the pinned stretch on wide screens,
      // or as the block passes through the screen on phones (not pinned there).
      const pinned = window.matchMedia("(min-width: 48rem)").matches;
      const raw = pinned ? -r.top / (r.height - vh) : (vh * 0.9 - r.top) / (r.height * 0.9);
      const p = Math.min(1, Math.max(0, raw));
      const lit = p * (spans.length + 2);
      spans.forEach((s, i) => (s.style.opacity = String(Math.min(1, Math.max(0.14, lit - i)))));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section
      ref={section}
      data-theme="dark"
      aria-label="رویکرد ما"
      className="group/m relative md:h-[260vh] data-[static]:h-auto"
    >
      <div className="relative md:sticky md:top-0 md:h-svh group-data-[static]/m:relative group-data-[static]/m:h-auto">
        <div
          ref={panel}
          className="relative flex flex-col items-center justify-center bg-ink px-6 py-24 text-paper will-change-transform md:absolute md:inset-0 md:py-0 group-data-[static]/m:relative group-data-[static]/m:py-32"
        >
          <Eyebrow index="04" label="Approach" light />
          <p className="mt-8 max-w-[22ch] text-center text-[clamp(2rem,4.6vw,5rem)] leading-[1.35] font-medium">
            {words.map((w, i) => (
              <span key={i} data-word="" className="transition-opacity duration-300">
                {w}{" "}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}
