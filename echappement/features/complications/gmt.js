"use client";

import { useEffect, useRef, useState } from "react";
import { zoneTime } from "@/lib/horology";
import { useInView } from "@/hooks/use-in-view";
import { Hand, Hub, Instrument, Numerals, Ticks, at } from "./dial-kit";

const CITIES = [
  ["Los Angeles", "America/Los_Angeles"],
  ["New York", "America/New_York"],
  ["São Paulo", "America/Sao_Paulo"],
  ["London", "Europe/London"],
  ["Geneva", "Europe/Zurich"],
  ["Cairo", "Africa/Cairo"],
  ["Dubai", "Asia/Dubai"],
  ["Tehran", "Asia/Tehran"],
  ["Mumbai", "Asia/Kolkata"],
  ["Singapore", "Asia/Singapore"],
  ["Tokyo", "Asia/Tokyo"],
  ["Sydney", "Australia/Sydney"],
  ["Auckland", "Pacific/Auckland"],
];
const hhmm = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.floor(m % 60)).padStart(2, "0")}`;
// The shortest turn from the last angle, so a hand never spins the long way round the dial.
const follow = (last, next) => last + ((((next - last) % 360) + 540) % 360) - 180;

const half = (r, inner, from, to) => {
  const [a, b] = [at(from, r), at(to, r)];
  const [c, d] = [at(to, inner), at(from, inner)];
  return `M${a}A${r} ${r} 0 0 1 ${b}L${c}A${inner} ${inner} 0 0 0 ${d}Z`;
};

// Local time on the main hands, home on the 24-hour hand, a third zone on the bezel.
export function Gmt() {
  const box = useRef(null);
  const { inView } = useInView(box);
  const [now, setNow] = useState(null);
  const [home, setHome] = useState("Europe/Zurich");
  const [local, setLocal] = useState("Asia/Tokyo");
  const [bezel, setBezel] = useState(0);
  const [angles, setAngles] = useState({ h: 305, m: 54, g: 152 });

  useEffect(() => {
    if (!inView) return;
    const tick = () => {
      const t = Date.now();
      const l = zoneTime(t, local);
      const g = zoneTime(t, home);
      setNow({ l, g });
      setAngles((a) => ({ h: follow(a.h, l.minutes / 2), m: follow(a.m, (l.minutes % 60) * 6 + l.seconds / 10), g: follow(a.g, g.minutes / 4) }));
    };
    const first = setTimeout(tick, 250);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [inView, home, local]);

  const name = (zone) => CITIES.find((c) => c[1] === zone)[0];
  const days = now ? Math.round((now.l.day - now.g.day) / 86400000) : 0;
  const third = now ? (now.g.minutes - bezel * 60 + 2880) % 1440 : 0;
  const gap = now ? (now.l.minutes - now.g.minutes + days * 1440) / 60 : 0;

  return (
    <div ref={box}>
      <Instrument className="mx-auto max-w-[34rem]" label="GMT watch with a twenty-four hour hand and a two-tone rotating bezel">
        <g className="hand-glide" style={{ transform: `rotate(${bezel * 15}deg)` }}>
          <path d={half(200, 164, -90, 90)} fill="#14213d" />
          <path d={half(200, 164, 90, 270)} fill="#4f1620" />
          <Numerals items={Array.from({ length: 11 }, (_, i) => [(i + 1) * 2, (i + 1) * 30])} r={182} size={15} radial />
          <path d="M0 -173L-9 -191H9Z" fill="#ede9df" />
        </g>
        <circle r="164" fill="url(#lacquer)" stroke="#ede9df" strokeOpacity=".3" strokeWidth=".8" />
        <Ticks count={60} r={159} len={5} strongLen={8} strong={(i) => i % 5 === 0} width={0.8} />
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at(i * 30, 136);
          return i % 3 ? <circle key={i} cx={x} cy={y} r="7" fill="#ede9df" /> : <rect key={i} x="-4" y="-150" width="8" height="26" fill="#ede9df" transform={`rotate(${i * 30})`} />;
        })}
        <Hand className="hand-glide" angle={angles.g} shape="needle" length={150} width={3} tail={26} fill="#b99a65">
          <path d="M0 -161L-9 -141H9Z" fill="#b99a65" />
        </Hand>
        <Hand className="hand-glide" angle={angles.h} length={84} width={15} tail={14} />
        <Hand className="hand-glide" angle={angles.m} length={132} width={11} tail={16} />
        <Hub r={7} />
      </Instrument>

      <div className="mx-auto mt-10 max-w-[34rem]">
        <div className="grid grid-cols-2 gap-6">
          {[
            ["You are in", local, setLocal, now?.l],
            ["Home is", home, setHome, now?.g],
          ].map(([label, zone, set, t], i) => (
            <label key={label} className="field">
              <span className="field-label">{label}</span>
              <select className="input" value={zone} onChange={(e) => set(e.target.value)}>
                {CITIES.map(([city, tz]) => (
                  <option key={tz} value={tz}>
                    {city}
                  </option>
                ))}
              </select>
              <span className={`num font-display text-4xl ${i ? "text-gold-soft" : "text-ivory"}`}>{t ? hhmm(t.minutes) : "––:––"}</span>
            </label>
          ))}
        </div>
        <p className="mt-6 min-h-12 text-sm text-ivory-dim">
          {now &&
            (gap === 0
              ? `${name(local)} and ${name(home)} share the same time.`
              : `${name(local)} is ${Math.abs(gap)} ${Math.abs(gap) === 1 ? "hour" : "hours"} ${gap > 0 ? "ahead of" : "behind"} ${name(home)}${days ? `, where it is ${days > 0 ? "still yesterday" : "already tomorrow"}` : ""}.`)}
        </p>
        <div className="flex items-center justify-between gap-4 border-t border-line pt-5">
          <p className="text-sm">
            <span className="block text-xs text-muted">Bezel, {bezel === 0 ? "not turned" : `turned ${Math.abs(bezel)} h ${bezel > 0 ? "clockwise" : "anticlockwise"}`}</span>
            <span className="num mt-1 block">A third zone reads {now ? hhmm(third) : "––:––"}</span>
          </p>
          <div className="flex gap-2">
            <button type="button" className="btn btn-outline btn-sm" aria-label="Turn the bezel one hour anticlockwise" onClick={() => setBezel((b) => b - 1)}>
              −1 h
            </button>
            <button type="button" className="btn btn-outline btn-sm" aria-label="Turn the bezel one hour clockwise" onClick={() => setBezel((b) => b + 1)}>
              +1 h
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
