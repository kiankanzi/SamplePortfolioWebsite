"use client";

import { useEffect, useMemo, useState } from "react";
import { moonDrift, moonPhase, moonYearsPerDay, phaseName } from "@/lib/horology";
import { MoonGlobe } from "./moon-globe";
import { Hand, Hub, Instrument, Numerals, Ticks } from "./dial-kit";

const DAY = 86400000;
const GEARS = { 59: 29.5, 135: 29.53125 };
const label = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const STARS = [[-60, -52, 1.6], [-30, -70, 1], [4, -58, 1.3], [38, -72, 1], [66, -48, 1.7], [-74, -18, 1], [80, -14, 1.2], [18, -84, 0.8], [-12, -36, 0.9], [50, -28, 0.8]];

/*
  Two views of the same night: the Moon itself, and the disc under a dial that stands in for it.
  The disc carries two moons, so it turns once every two months behind a double-humped window.
*/
export function MoonPhase() {
  const [today, setToday] = useState(null);
  const [offset, setOffset] = useState(0);
  const [teeth, setTeeth] = useState(59);
  const [years, setYears] = useState(0);
  // Today is only known in the browser; until then the page shows a full moon.
  useEffect(() => {
    const id = requestAnimationFrame(() => setToday(Date.now()));
    return () => cancelAnimationFrame(id);
  }, []);
  const date = today === null ? null : today + offset * DAY;
  const { phase, lit } = useMemo(() => (date === null ? { phase: 0.5, lit: 1 } : moonPhase(date)), [date]);
  const drift = moonDrift(GEARS[teeth], years);
  const shown = phase + drift / 29.530588853;
  const spare = moonYearsPerDay(GEARS[teeth]);

  return (
    <div>
      <div className="mx-auto grid max-w-[40rem] items-center gap-8 sm:grid-cols-[1fr_1.35fr]">
        <figure className="text-center">
          <MoonGlobe phase={phase} className="mx-auto w-40 sm:w-full" />
          <figcaption className="mt-5">
            <span className="block font-display text-2xl">{phaseName(phase)}</span>
            <span className="num mt-1 block text-xs text-stone">{Math.round(lit * 100)}% lit</span>
          </figcaption>
        </figure>
        <Instrument label={`Moon-phase dial showing: ${phaseName(((shown % 1) + 1) % 1)}`}>
          <Ticks count={60} r={194} len={5} strongLen={10} strong={(i) => i % 5 === 0} />
          <Numerals serif size={27} r={160} items={[["XII", 0], ["III", 90], ["IX", 270], ["I", 30], ["II", 60], ["IV", 120], ["V", 150], ["VI", 180], ["VII", 210], ["VIII", 240], ["X", 300], ["XI", 330]]} />
          <defs>
            {/* The window: a half circle with two humps that swallow the moon at either side. */}
            <clipPath id="moon-window">
              <path d="M-88 42A88 88 0 0 1 88 42A33 33 0 0 0 22 42L22 46H-22L-22 42A33 33 0 0 0 -88 42Z" />
            </clipPath>
            <radialGradient id="night" cx="50%" cy="60%" r="70%">
              <stop offset="0" stopColor="#24386b" />
              <stop offset="1" stopColor="#0c1430" />
            </radialGradient>
            <radialGradient id="gold-moon" cx="36%" cy="32%" r="80%">
              <stop offset="0" stopColor="#f6e3b8" />
              <stop offset=".6" stopColor="#c9a869" />
              <stop offset="1" stopColor="#7d6337" />
            </radialGradient>
          </defs>
          <g clipPath="url(#moon-window)">
            <g className="hand-glide" style={{ transform: `translate(0px, 42px) rotate(${(shown - 0.5) * 180}deg)` }}>
              <circle r="92" fill="url(#night)" />
              {[0, 180].map((turn) => (
                <g key={turn} transform={`rotate(${turn})`}>
                  {STARS.map(([x, y, r]) => (
                    <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="#d1b88a" />
                  ))}
                  <circle cy="-55" r="29" fill="url(#gold-moon)" />
                  <g fill="#8a6d3c" opacity=".45">
                    <circle cx="-9" cy="-63" r="7" />
                    <circle cx="8" cy="-50" r="5" />
                    <circle cx="4" cy="-68" r="3.4" />
                  </g>
                </g>
              ))}
            </g>
          </g>
          <path d="M-88 42A88 88 0 0 1 88 42A33 33 0 0 0 22 42L22 46H-22L-22 42A33 33 0 0 0 -88 42Z" fill="none" stroke="#ede9df" strokeOpacity=".5" />
          <Hand angle={304} length={92} width={12} tail={14} fill="url(#brass)" />
          <Hand angle={54} length={140} width={9} tail={18} fill="url(#brass)" />
          <Hub r={6} fill="#c9a869" />
        </Instrument>
      </div>

      <div className="mx-auto mt-10 grid max-w-[40rem] gap-8">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor="moon-day" className="field-label">
              Night
            </label>
            <span className="num text-sm" suppressHydrationWarning>
              {date === null ? "Tonight" : offset === 0 ? "Tonight" : label.format(date)}
            </span>
          </div>
          <input
            id="moon-day"
            type="range"
            min={-30}
            max={30}
            step={1}
            value={offset}
            onChange={(e) => setOffset(Number(e.target.value))}
            aria-valuetext={date === null || offset === 0 ? "Tonight" : label.format(date)}
            className="range-lux mt-3 w-full"
          />
        </div>
        <div className="border-t border-line pt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div role="group" aria-label="Moon gear" className="flex">
              {[59, 135].map((n) => (
                <button key={n} type="button" aria-pressed={teeth === n} onClick={() => setTeeth(n)} className={`num min-h-11 border px-4 text-sm transition-colors first:rounded-l-control last:rounded-r-control ${teeth === n ? "border-ink bg-ink text-paper" : "border-line-strong text-ink-soft hover:text-ink"}`}>
                  {n} teeth
                </button>
              ))}
            </div>
            <span className="num text-sm">{years === 0 ? "Just set" : `${years} ${years === 1 ? "year" : "years"} without setting`}</span>
          </div>
          <input type="range" min={0} max={40} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} aria-label="Years since the moon was set" aria-valuetext={`${years} years`} className="range-lux mt-4 w-full" />
          <p className="mt-4 min-h-12 text-sm text-ink-soft" aria-live="polite">
            {Math.abs(drift) < 0.05
              ? `A ${teeth}-tooth moon is one day out after about ${spare < 10 ? spare.toFixed(1) : Math.round(spare)} years.`
              : `The dial is now ${Math.abs(drift).toFixed(1)} days ${drift > 0 ? "ahead of" : "behind"} the sky.${Math.abs(drift) >= 1 ? " Compare the two moons above." : ""}`}
          </p>
        </div>
      </div>
    </div>
  );
}
