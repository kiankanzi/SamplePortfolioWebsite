"use client";

import { useRef, type CSSProperties } from "react";
import { CircuitField } from "@/components/circuit-field";
import { HeroGlobe } from "@/components/hero-globe";
import { Lines } from "@/components/reveal";
import { CrossRow, PillLink } from "@/components/ui";
import { clamp, easeOut, useScrollFx } from "@/lib/scroll";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/*
  First screen: the globe and the code field sit behind the main headline in one stage.
  Scrolling away, the stage tucks in and rounds off, the globe sinks and the headline
  rises faster (and all of it comes back on the way up).
*/
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const globe = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);

  useScrollFx(section, (r, vh) => {
    const p = easeOut(clamp(-r.top / (vh * 0.9)));
    if (stage.current) {
      stage.current.style.transform = `scale(${1 - 0.07 * p})`;
      stage.current.style.borderRadius = `${20 + 28 * p}px`;
    }
    if (globe.current) globe.current.style.transform = `translateY(${p * 9}%) scale(${1 + 0.12 * p})`;
    if (copy.current) {
      copy.current.style.transform = `translateY(${-p * 26}%)`;
      copy.current.style.opacity = String(1 - p * 0.9);
    }
  });

  return (
    <section ref={section} aria-labelledby="hero-title" className="relative flex min-h-svh flex-col">
      <div className="wrap flex flex-1 flex-col pt-[4.5rem] pb-4 md:pt-20 md:pb-5">
        <div
          ref={stage}
          className="enter-stage relative isolate flex min-h-[34rem] flex-1 flex-col overflow-hidden rounded-[var(--radius-stage)] bg-paper will-change-transform"
        >
          <CircuitField statusY={22} className="[mask-image:radial-gradient(120%_100%_at_50%_45%,#000_45%,transparent_95%)]" />

          {/* The globe sits behind the headline. */}
          <div ref={globe} className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform">
            <div
              data-field-anchor
              className="pointer-events-auto flex aspect-square h-[92%] max-h-[48rem] max-w-[120%] items-center justify-center max-md:mt-[-18%] max-md:h-auto max-md:w-[118%]"
            >
              <HeroGlobe intensity={0.8} />
            </div>
          </div>

          {/* Soft paper fade so the headline reads over the globe. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-paper via-paper/75 to-transparent"
          />

          <div ref={copy} className="pointer-events-none relative mt-auto p-5 will-change-transform md:p-[3vw]">
            <h1 id="hero-title" className="display-xl enter-lines" style={order(3)}>
              <Lines
                lines={[
                  "برند شما را",
                  <>
                    <span className="text-accent">به دنیا وصل</span> می‌کنیم
                  </>,
                ]}
              />
            </h1>
            <div className="mt-5 flex flex-col gap-5 md:mt-7 md:flex-row md:items-end md:justify-between">
              <p className="enter statement max-w-md text-muted" style={order(5)}>
                طراحی و ساخت وب‌سایت، از ایده تا انتشار.
              </p>
              <div className="enter pointer-events-auto" style={order(6)}>
                <PillLink href="#contact" tone="dark">
                  شروع پروژه
                </PillLink>
              </div>
            </div>
          </div>
        </div>

        <CrossRow className="enter mt-4" label="برای دیدن ادامه اسکرول کنید" />
      </div>
    </section>
  );
}
