"use client";

import { useRef, type CSSProperties } from "react";
import { CircuitField } from "@/components/circuit-field";
import { useT } from "@/components/i18n";
import { LocalClock } from "@/components/local-clock";
import { Lines } from "@/components/reveal";
import { CrossRow, PillLink } from "@/components/ui";
import { isLite } from "@/lib/lite";
import { clamp, easeOut, useScrollFx } from "@/lib/scroll";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/*
  First screen: the particle Earth (in the world behind the page) sits behind the main
  headline; the code layer (dot field, tracking boxes, rays to the Earth) frames it, with
  the studio's live time and coordinates in the corners. Scrolling away, the copy rises
  and fades while the world begins to morph into the next section's shape. The block
  only moves; the fade and blur go on the text, and each glass pill fades itself, since
  glass inside a faded or blurred parent stops blurring the world behind it. On the lite
  tier the text only fades: a blur that changes every frame over the headline is among
  the most expensive things a phone can be asked to draw.
*/
export function Hero() {
  const t = useT();
  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const hud = useRef<HTMLDivElement>(null);
  const fades = useRef<HTMLElement[] | null>(null);

  useScrollFx(section, (r, vh) => {
    const p = easeOut(clamp(-r.top / (vh * 0.9)));
    if (copy.current) {
      copy.current.style.transform = p > 0 ? `translateY(${-p * 30}%)` : "";
      fades.current ??= [...copy.current.querySelectorAll<HTMLElement>("[data-hero-fade], .pill")];
      const blur = !isLite();
      for (const el of fades.current) {
        el.style.opacity = p > 0 ? String(1 - p) : "";
        if (blur && el.dataset.heroFade !== undefined) el.style.filter = p > 0.01 ? `blur(${p * 10}px)` : "";
      }
    }
    if (hud.current) hud.current.style.opacity = String(1 - p * 1.4);
  });

  return (
    <section
      ref={section}
      data-world="earth"
      data-label={t.nav[0].label}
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
        <p className="tag enter flex flex-col gap-1 text-muted" style={{ ...order(3), textAlign: t.dir === "rtl" ? "right" : "left" }}>
          <span className="text-ink">Local time — Tehran</span>
          <LocalClock />
        </p>
        <p className="tag enter flex flex-col gap-1 text-muted max-sm:hidden" style={{ ...order(4), textAlign: t.dir === "rtl" ? "left" : "right" }}>
          <span className="text-ink">Studio</span>
          <span>35.69°N 51.39°E</span>
        </p>
      </div>

      <div ref={copy} className="wrap relative mt-auto pb-24 will-change-transform md:pb-28">
        <h1 id="hero-title" data-hero-fade className="display-xl glow enter-lines" style={order(4)}>
          <Lines
            lines={[
              t.hero.line1,
              <>
                <span className="text-accent-bright">{t.hero.accent}</span>
                {t.hero.rest}
              </>,
            ]}
          />
        </h1>
        <div className="mt-6 flex flex-col gap-5 md:mt-8 md:flex-row md:items-end md:justify-between">
          <p className="enter statement max-w-md text-muted" style={order(6)}>
            <span data-hero-fade className="block">
              {t.hero.statement}
            </span>
          </p>
          <div className="enter flex gap-2" style={order(7)}>
            <PillLink href="#contact" tone="accent">
              {t.ui.startProject}
            </PillLink>
            <PillLink href="#projects" tone="light">
              {t.hero.work}
            </PillLink>
          </div>
        </div>
        <div data-hero-fade className="mt-10 max-md:hidden">
          <CrossRow className="enter" label={t.ui.scrollHint} />
        </div>
      </div>
    </section>
  );
}
