"use client";

import { useRef, type FormEvent } from "react";

const START = 46;
const cut = (v: number) => `inset(0 ${100 - v}% 0 0)`;

/*
  The plan laid over the finished page, with a handle to compare them. A native range input
  lies over the picture, so mouse, touch, keyboard and screen readers work without gesture
  code; the script only moves a clip and the handle, with no layout and no render.
  The drawing is made on the same 1280 x 800 grid as the screenshots, so the two line up.
*/
export function PlanCompare({ slug, label }: { slug: string; label: string }) {
  const plan = useRef<HTMLImageElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const move = (e: FormEvent<HTMLInputElement>) => {
    const v = e.currentTarget.valueAsNumber;
    if (plan.current) plan.current.style.clipPath = cut(v);
    if (bar.current) bar.current.style.transform = `translateX(${v}%)`;
    e.currentTarget.setAttribute("aria-valuetext", `${Math.round(v)}%`);
  };
  const shot = `/work/${slug}`;
  return (
    <div dir="ltr" className="compare">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${shot}-1280.webp`}
        srcSet={`${shot}-720.webp 720w, ${shot}-1280.webp 1280w, ${shot}-1920.webp 1920w`}
        // The first entry keeps 3x phone screens on the 720 px file: 2x is as sharp to the eye at half the bytes.
        sizes="(max-width: 48rem) and (min-resolution: 2.5dppx) 54vw, (min-width: 64rem) 90vw, 94vw"
        width={1280}
        height={800}
        alt=""
        loading="lazy"
        decoding="async"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={plan} src={`${shot}-plan.svg`} width={1280} height={800} alt="" loading="lazy" decoding="async" style={{ clipPath: cut(START) }} />
      <input type="range" min={0} max={100} step="any" defaultValue={START} aria-label={label} aria-valuetext={`${START}%`} onInput={move} />
      <div ref={bar} aria-hidden="true" className="compare-bar" style={{ transform: `translateX(${START}%)` }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
        </svg>
      </div>
    </div>
  );
}
