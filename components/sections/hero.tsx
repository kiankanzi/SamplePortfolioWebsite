"use client";

import { useRef, type CSSProperties } from "react";
import { CircuitField } from "@/components/circuit-field";
import { LocalClock } from "@/components/local-clock";
import { Lines } from "@/components/reveal";
import { CrossRow, PillLink } from "@/components/ui";
import { clamp, easeOut, useScrollFx } from "@/lib/scroll";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/*
  First screen: the particle Earth (in the world behind the page) sits behind the main
  headline; the code layer (dot field, tracking boxes, rays to the Earth) frames it, with
  the studio's live time and coordinates in the corners. Scrolling away, the copy rises
  and fades while the world begins to morph into the next section's shape.
*/
export function Hero() {
  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);

  useScrollFx(section, (r, vh) => {
    const p = easeOut(clamp(-r.top / (vh * 0.9)));
    if (copy.current) {
      copy.current.style.transform = `translateY(${-p * 30}%)`;
      copy.current.style.opacity = String(1 - p);
      copy.current.style.filter = p > 0.01 ? `blur(${p * 10}px)` : "";
    }
    if (hud.current) hud.current.style.opacity = String(1 - p * 1.4);
  });

  return (
    <section
      ref={section}
      data-world="earth"
      data-label="خانه"
      aria-labelledby="hero-title"
      className="relative flex min-h-svh flex-col overflow-hidden"
    >
      {/* Code layer around the Earth, clear in the middle. */}
      <CircuitField
        topClear={88}
        statusY={168}
        className="[mask-image:radial-gradient(60%_58%_at_50%_45%,transparent_35%,#000_80%)] opacity-70"
      />
      <div data-field-anchor aria-hidden="true" className="pointer-events-none absolute top-[44%] left-1/2 size-24 -translate-x-1/2 -translate-y-1/2" />

      <div ref={hud} className="wrap pointer-events-none relative flex justify-between pt-24 md:pt-28">
        <p className="tag enter flex flex-col gap-1 text-left text-muted" style={order(3)}>
          <span className="text-ink">Local time — Tehran</span>
          <LocalClock />
        </p>
        <p className="tag enter flex flex-col gap-1 text-muted max-sm:hidden" style={order(4)}>
          <span className="text-ink">Studio</span>
          <span>35.69°N 51.39°E</span>
        </p>
      </div>

      <div ref={copy} className="wrap relative mt-auto pb-24 will-change-transform md:pb-28">
        <h1 id="hero-title" className="display-xl glow enter-lines" style={order(4)}>
          <Lines
            lines={[
              "برند شما را",
              <>
                <span className="text-accent-bright">به دنیا وصل</span> می‌کنیم
              </>,
            ]}
          />
        </h1>
        <div className="mt-6 flex flex-col gap-5 md:mt-8 md:flex-row md:items-end md:justify-between">
          <p className="enter statement max-w-md text-muted" style={order(6)}>
            طراحی و ساخت وب‌سایت، از ایده تا انتشار.
          </p>
          <div className="enter flex gap-2" style={order(7)}>
            <PillLink href="#contact" tone="accent">
              شروع پروژه
            </PillLink>
            <PillLink href="#projects" tone="light">
              نمونه کارها
            </PillLink>
          </div>
        </div>
        <CrossRow className="enter mt-10 max-md:hidden" label="برای دیدن ادامه اسکرول کنید" />
      </div>
    </section>
  );
}
