"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Play } from "lucide-react";
import { useInView } from "@/hooks/use-in-view";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { hasWebGL } from "@/hooks/use-webgl";

const TourbillonScene = dynamic(() => import("./tourbillon-scene").then((m) => m.TourbillonScene), { ssr: false, loading: () => null });

const SPEEDS = [
  [0.12, "Slow motion"],
  [1, "Real time"],
  [15, "One turn in four seconds"],
];
const PULL = 8; // seconds a day gained or lost by an unbalanced escapement at its worst angle
const POINTS = 90;

/*
  The cage in 3D, and underneath it the reason it exists. An escapement that is slightly out of
  balance runs fast at one angle and slow at the opposite one. Hold it still and the error adds
  up; turn it, and the errors cancel. The figures are an illustration, not a measurement.
  A still render (made by scripts/render-tourbillon.mjs) stands there until someone starts it.
*/
export function Tourbillon() {
  const box = useRef(null);
  const { inView } = useInView(box, { rootMargin: "0px" });
  const [view, setView] = useState("still"); // "still" | "live" | "unavailable"
  const reduced = useReducedMotion();
  const [picked, setSpeed] = useState(null);
  const [held, setHeld] = useState(false);
  const [ready, setReady] = useState(false);
  const speed = picked ?? (reduced ? 0.12 : 15);
  const trace = useRef({ rates: [], sum: 0, time: 0, next: 0 });
  const line = useRef(null);
  const average = useRef(null);

  const onFrame = (angle, dt) => {
    const t = trace.current;
    const rate = Math.cos(angle) * PULL;
    t.sum += rate * dt;
    t.time += dt;
    t.next += dt;
    if (t.next < 1.4) return;
    t.next = 0;
    t.rates.push(rate);
    if (t.rates.length > POINTS) t.rates.shift();
    line.current?.setAttribute("d", t.rates.map((r, i) => `${i ? "L" : "M"}${((i / (POINTS - 1)) * 300).toFixed(1)} ${(30 - (r / PULL) * 24).toFixed(1)}`).join(""));
    if (average.current) {
      const mean = t.sum / t.time;
      average.current.textContent = `${mean >= 0.05 ? "+" : mean <= -0.05 ? "−" : ""}${Math.abs(mean).toFixed(1)}`;
    }
  };
  // Any of the controls starts the machine, as its own button does.
  const start = () => setView((v) => (v === "still" ? (hasWebGL() ? "live" : "unavailable") : v));
  const hold = (next) => {
    start();
    trace.current = { rates: [], sum: 0, time: 0, next: 0 };
    setHeld(next);
  };

  return (
    <div ref={box}>
      <div className="relative mx-auto aspect-square max-w-[36rem]">
        <Image src="/editorial/tourbillon.webp" alt="A flying tourbillon: the balance, hairspring and escape wheel in their cage" fill sizes="(min-width: 640px) 36rem, 100vw" className={`object-contain transition-opacity duration-400 ${view === "live" && ready ? "opacity-0" : "opacity-100"}`} />
        {view === "live" && (
          <div className={`absolute inset-0 transition-opacity duration-400 ${ready ? "opacity-100" : "opacity-0"}`}>
            <TourbillonScene speed={speed} held={held} active={inView} onFrame={onFrame} onReady={() => setReady(true)} />
          </div>
        )}
        {view === "still" && (
          <button type="button" onClick={start} className="btn btn-primary !absolute bottom-2 left-1/2 -translate-x-1/2">
            <Play className="size-4" strokeWidth={1.4} aria-hidden /> Set it running
          </button>
        )}
        {view === "unavailable" && <p role="status" className="absolute inset-x-0 bottom-2 text-center text-sm text-ink-soft">This demonstration needs WebGL, which is switched off in this browser.</p>}
      </div>
      <div className="mx-auto mt-6 max-w-[34rem]">
        <div role="group" aria-label="Speed" className="grid grid-cols-3">
          {SPEEDS.map(([value, name]) => (
            <button
              key={value}
              type="button"
              aria-pressed={speed === value}
              onClick={() => {
                start();
                setSpeed(value);
              }}
              className={`min-h-12 border px-2 text-xs transition-colors first:rounded-l-control last:rounded-r-control sm:text-sm ${speed === value ? "relative z-10 border-ink bg-ink text-paper" : "-ml-px border-line-strong text-ink-soft first:ml-0 hover:text-ink"}`}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="mt-8 border-t border-line pt-6">
          <div className="flex items-end justify-between gap-6">
            <p className="text-sm text-ink-soft">
              <span className="block text-xs text-stone">Average error from gravity</span>
              <span className="num mt-1 block">
                <span ref={average} className="font-display text-4xl text-ink">
                  0.0
                </span>{" "}
                s a day
              </span>
            </p>
            <button type="button" aria-pressed={held} onClick={() => hold(!held)} className="btn btn-outline btn-sm">
              {held ? "Let the cage turn" : "Hold the cage"}
            </button>
          </div>
          <svg viewBox="0 0 300 60" className="mt-5 w-full" aria-hidden preserveAspectRatio="none">
            <path d="M0 30H300" stroke="#151513" strokeOpacity=".2" vectorEffect="non-scaling-stroke" />
            <path ref={line} fill="none" stroke="#765528" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </svg>
          <p className="mt-4 min-h-12 text-sm text-ink-soft">
            {held
              ? "Held still, like an ordinary escapement: the same angle, the same error, all day long."
              : "Turning: the error swings from fast to slow once a minute, and the average settles at zero."}
          </p>
        </div>
      </div>
    </div>
  );
}
