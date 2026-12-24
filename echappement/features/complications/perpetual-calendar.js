"use client";

import { useEffect, useRef, useState } from "react";
import { isLeap, nextDay, nextShown, weekday } from "@/lib/horology";
import { Hand, Hub, Instrument, Numerals, Register, Ticks } from "./dial-kit";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const text = ({ y, m, d }) => `${d} ${MONTHS[m]} ${y}`;
const START = { y: 2027, m: 1, d: 27 };
const JUMPS = [
  ["30 April", (y) => ({ y, m: 3, d: 30 })],
  ["28 February", (y) => ({ y: isLeap(y) ? y + 1 : y, m: 1, d: 28 })],
  ["29 February", () => ({ y: 2028, m: 1, d: 29 })],
  ["28 February 2100", () => ({ y: 2100, m: 1, d: 28 })],
];
// Hands only ever move forward: keep each angle growing past 360 instead of jumping back.
const onward = (last, next) => last + ((((next - last) % 360) + 360) % 360);
const anglesOf = (t, last = { date: 0, day: 0, month: 0, leap: 0 }) => ({
  date: onward(last.date, ((t.d - 1) / 31) * 360),
  day: onward(last.day, (weekday(t) / 7) * 360),
  month: onward(last.month, (t.m / 12) * 360),
  leap: onward(last.leap, ((t.y % 4) / 4) * 360),
});

export function PerpetualCalendar() {
  const [{ now, angles, from }, set] = useState({ now: START, angles: anglesOf(START), from: null });
  const [holding, setHolding] = useState(false);
  const step = useRef(() => {});
  const go = (next, before = null) => set((s) => ({ now: next, angles: anglesOf(next, s.angles), from: before }));
  useEffect(() => {
    step.current = () => go(nextDay(now), now);
  });
  // Hold the button and the days run.
  useEffect(() => {
    if (!holding) return;
    let id;
    const wait = setTimeout(() => {
      id = setInterval(() => step.current(), 140);
    }, 450);
    const end = () => setHolding(false);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    return () => {
      clearTimeout(wait);
      clearInterval(id);
      window.removeEventListener("pointerup", end);
      window.removeEventListener("pointercancel", end);
    };
  }, [holding]);

  const shown = nextShown(now);
  const skipped = from ? 31 - from.d : 0;
  const rows = [
    ["Simple date", "Always counts to 31", shown.simple],
    ["Annual calendar", "Knows 30 and 31, not February", shown.annual],
    ["Perpetual calendar", "Knows every month and leap years", shown.perpetual],
  ];

  return (
    <div>
      <Instrument className="mx-auto max-w-[34rem]" label={`Perpetual calendar showing ${DAYS[weekday(now)]}, ${text(now)}`}>
        <Ticks count={60} r={194} len={5} strongLen={9} strong={(i) => i % 5 === 0} />
        <Numerals serif size={25} r={166} items={[["XII", 0], ["I", 30], ["II", 60], ["IV", 120], ["V", 150], ["VII", 210], ["VIII", 240], ["X", 300], ["XI", 330]]} />
        <Register x={92} r={58}>
          <Numerals size={8.6} r={48} items={Array.from({ length: 31 }, (_, i) => [i + 1, (i / 31) * 360]).filter((_, i) => i % 2 === 0)} />
          <Ticks count={31} r={39} len={3} width={0.6} />
          <Hand shape="pointer" className="hand-step" angle={angles.date} length={38} width={5} tail={9} fill="#d1b88a" />
          <Hub r={3} />
        </Register>
        <Register x={-92} r={58}>
          <Numerals size={8.4} r={46} items={DAYS.map((d, i) => [d.slice(0, 3).toUpperCase(), (i / 7) * 360])} radial />
          <Hand shape="pointer" className="hand-step" angle={angles.day} length={35} width={5} tail={9} />
          <Hub r={3} />
        </Register>
        <Register y={92} r={58}>
          <Numerals size={8.4} r={47} items={MONTHS.map((m, i) => [m.slice(0, 3).toUpperCase(), i * 30])} radial />
          <circle r="22" fill="none" stroke="#ede9df" strokeOpacity=".2" strokeWidth=".7" />
          <Numerals size={7.5} r={15} items={[["L", 0], ["1", 90], ["2", 180], ["3", 270]]} color="#d1b88a" />
          <Hand shape="pointer" className="hand-step" angle={angles.month} length={37} width={5} tail={9} />
          <Hand shape="pointer" className="hand-step" angle={angles.leap} length={11} width={3.4} tail={4} fill="#d1b88a" />
          <Hub r={2.4} />
        </Register>
        <Hand angle={304} length={98} width={12} tail={15} />
        <Hand angle={54} length={150} width={9} tail={18} />
        <Hub r={6} />
      </Instrument>

      <div className="mx-auto mt-10 max-w-[34rem]">
        <p className="text-center">
          <span className="block text-sm text-stone">{DAYS[weekday(now)]}</span>
          <span className="num mt-1 block font-display text-4xl leading-tight sm:text-5xl" aria-live={holding ? "off" : "polite"}>
            {text(now)}
          </span>
        </p>
        <p className="mt-3 min-h-10 text-center text-sm text-ink-soft">
          {from && now.d === 1 && skipped > 0 ? `At midnight the date jumped ${skipped === 1 ? "one day" : `${["", "", "two", "three"][skipped]} days`} on its own.` : from ? "" : "Hold the button to let the days run."}
        </p>
        <button type="button" className="btn btn-primary btn-block mt-3 touch-manipulation select-none" onClick={() => step.current()} onPointerDown={() => setHolding(true)}>
          Next day
        </button>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {JUMPS.map(([name, make]) => (
            <button key={name} type="button" className="num min-h-11 rounded-control border border-line-strong px-2 py-2 text-xs text-ink-soft transition-colors hover:border-ink hover:text-ink" onClick={() => go(make(now.y === 2100 ? 2027 : now.y))}>
              {name}
            </button>
          ))}
        </div>

        <table className="mt-10 w-full text-left text-sm">
          <caption className="pb-4 text-left text-ink-soft">
            Tomorrow is the <span className="num text-ink">{shown.sky.d}</span>. Left alone overnight, each watch would show:
          </caption>
          <tbody>
            {rows.map(([name, note, d]) => (
              <tr key={name} className="border-t border-line">
                <th scope="row" className="py-3.5 pr-4 font-normal">
                  {name}
                  <span className="block text-xs text-stone">{note}</span>
                </th>
                <td className="num py-3.5 text-right font-display text-2xl">{d}</td>
                <td className={`w-28 py-3.5 pl-4 text-right text-xs ${d === shown.sky.d ? "text-brass" : "text-danger"}`}>{d === shown.sky.d ? "Correct" : "Set by hand"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 min-h-10 text-xs leading-relaxed text-stone">
          {shown.perpetual !== shown.sky.d
            ? "2100 is divided by four but is not a leap year. The cam inside does not know that, so every perpetual calendar will need one correction."
            : "The month cam turns once in four years. Notches of different depths tell a lever how far to push the date."}
        </p>
      </div>
    </div>
  );
}
