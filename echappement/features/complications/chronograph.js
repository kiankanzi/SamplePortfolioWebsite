"use client";

import { useRef, useState } from "react";
import { tachymeter } from "@/lib/horology";
import { useFrameLoop } from "@/hooks/use-frame-loop";
import { useInView } from "@/hooks/use-in-view";
import { Hand, Hub, Instrument, Numerals, Register, Ticks } from "./dial-kit";

const TACHY = [500, 400, 300, 240, 200, 180, 160, 140, 130, 120, 110, 100, 90, 80, 75, 70, 65, 60];
const BEAT = 1000 / 8; // 28,800 vibrations an hour: the hand moves eight times a second

const clock = (ms) => {
  const s = Math.floor(ms / 1000);
  const two = (n) => String(n).padStart(2, "0");
  return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}.${Math.floor((ms % 1000) / 100)}`;
};

// A column-wheel chronograph with a split-seconds hand. Every pusher does what it does on the watch.
export function Chronograph() {
  const box = useRef(null);
  const { inView } = useInView(box, { rootMargin: "0px" });
  const [running, setRunning] = useState(false);
  const [split, setSplit] = useState(null); // ms at which the split hand was stopped
  const [stopped, setStopped] = useState(0);
  const base = useRef({ from: 0, kept: 0 });
  const sweep = useRef(null);
  const rattrapante = useRef(null);
  const minutes = useRef(null);
  const hours = useRef(null);
  const seconds = useRef(null);
  const digits = useRef(null);

  const elapsed = () => (running ? performance.now() - base.current.from + base.current.kept : base.current.kept);
  const place = (ms) => {
    const t = Math.floor(ms / BEAT) * BEAT;
    const turn = (ref, deg) => ref.current && (ref.current.style.transform = `rotate(${deg}deg)`);
    turn(sweep, (t / 60000) * 360);
    if (split === null) turn(rattrapante, (t / 60000) * 360);
    // The minute counter jumps, the hour counter creeps.
    turn(minutes, Math.floor(t / 60000) * 12);
    turn(hours, (t / 43200000) * 360);
    if (digits.current) digits.current.textContent = clock(ms);
  };
  useFrameLoop(() => {
    const now = new Date();
    seconds.current.style.transform = `rotate(${(now.getSeconds() + Math.floor(now.getMilliseconds() / BEAT) / 8) * 6}deg)`;
    if (running) place(elapsed());
  }, inView);

  const toggle = () => {
    const now = performance.now();
    if (running) {
      base.current.kept += now - base.current.from;
      setStopped(base.current.kept);
      place(base.current.kept);
    } else {
      base.current.from = now;
    }
    setRunning(!running);
  };
  // At rest it returns to zero; while running it flies back and starts again without stopping.
  const reset = () => {
    base.current = { from: performance.now(), kept: 0 };
    setSplit(null);
    setStopped(0);
    for (const ref of [sweep, rattrapante, minutes, hours]) ref.current.style.transform = "rotate(0deg)";
    digits.current.textContent = clock(0);
  };
  const speed = !running && stopped ? tachymeter(stopped / 1000) : null;
  const message = running
    ? split === null
      ? "Running. Stop it after one kilometre to read an average speed."
      : `Split held at ${clock(split)}. Release it and it catches up.`
    : stopped
      ? speed
        ? `Stopped at ${clock(stopped)}. Over one kilometre, that is ${Math.round(speed)} km/h.`
        : `Stopped at ${clock(stopped)}. The tachymeter reads times between 7 and 60 seconds.`
      : "Ready. Press start.";

  return (
    <div ref={box}>
      <div className="relative mx-auto max-w-[34rem]">
        {/* Pushers on the flank of the case, at two, three and four o'clock. */}
        <Pusher angle={60} label={running ? "Stop" : "Start"} onClick={toggle} />
        <Pusher angle={120} label={running ? "Fly back to zero" : "Reset"} onClick={reset} />
        <Instrument label="Chronograph with thirty-minute and twelve-hour counters and a tachymeter scale">
          <circle r="200" fill="#0a0a0b" />
          <Numerals items={TACHY.map((v) => [v, (3600 / v) * 6])} r={187} size={9.5} radial opacity={0.9} />
          <circle r="174" fill="url(#lacquer)" stroke="#ede9df" strokeOpacity=".25" strokeWidth=".6" />
          <Ticks count={300} r={171} len={4} strongLen={9} strong={(i) => i % 5 === 0} width={0.6} />
          <Numerals items={Array.from({ length: 12 }, (_, i) => [(i + 1) * 5, (i + 1) * 30])} r={151} size={11} />
          <Register x={78} r={46}>
            <Ticks count={30} r={43} len={4} strongLen={8} strong={(i) => i % 5 === 0} width={0.7} />
            <Numerals items={[["10", 120], ["20", 240], ["30", 0]]} r={27} size={10} />
            <Hand ref={minutes} shape="pointer" length={36} width={5} tail={8} fill="#b99a65" className="chrono-snap" />
            <Hub r={3} />
          </Register>
          <Register y={78} r={46}>
            <Ticks count={48} r={43} len={3} strongLen={8} strong={(i) => i % 4 === 0} width={0.6} />
            <Numerals items={[["3", 90], ["6", 180], ["9", 270], ["12", 0]]} r={27} size={10} />
            <Hand ref={hours} shape="pointer" length={34} width={5} tail={8} fill="#b99a65" />
            <Hub r={3} />
          </Register>
          <Register x={-78} r={46}>
            <Ticks count={60} r={43} len={3} strongLen={8} strong={(i) => i % 15 === 0} width={0.6} />
            <Numerals items={[["15", 90], ["30", 180], ["45", 270], ["60", 0]]} r={27} size={9} />
            <Hand ref={seconds} shape="pointer" length={38} width={3} tail={9} />
            <Hub r={3} />
          </Register>
          <Hand ref={rattrapante} shape="needle" length={166} width={2.6} tail={34} fill="#8f8a7d" />
          <Hand ref={sweep} shape="needle" length={168} width={2.6} tail={38} fill="#d1b88a" className={running ? "" : "chrono-snap"}>
            <circle cy="38" r="4.5" fill="#d1b88a" />
          </Hand>
          <Hub r={6.5} fill="#d1b88a" />
        </Instrument>
      </div>
      <div className="mx-auto mt-10 max-w-[34rem]">
        <p className="num text-center font-display text-5xl leading-none" aria-hidden>
          <span ref={digits}>00:00:00.0</span>
        </p>
        <p className="mt-4 min-h-12 text-center text-sm text-ivory-dim" aria-live="polite">
          {message}
        </p>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <button type="button" onClick={toggle} className="btn btn-primary !px-2">
            {running ? "Stop" : "Start"}
          </button>
          <button
            type="button"
            disabled={!running && split === null}
            onClick={() => setSplit((s) => (s === null ? elapsed() : null))}
            aria-pressed={split !== null}
            className="btn btn-outline !px-2"
          >
            {split === null ? "Split" : "Release"}
          </button>
          <button type="button" disabled={!running && !stopped} onClick={reset} className="btn btn-outline !px-2">
            {running ? "Fly back" : "Reset"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Pusher({ angle, label, onClick }) {
  return (
    <span className="pointer-events-none absolute inset-0" style={{ transform: `rotate(${angle - 90}deg)` }}>
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        title={label}
        onClick={onClick}
        className="pointer-events-auto absolute left-full top-1/2 -ml-4 grid h-14 w-12 -translate-y-1/2 place-items-center transition-transform duration-100 active:-translate-x-1.5"
      >
        <span className="flex h-9 w-full items-center">
          <span className="h-5 w-4 bg-linear-to-b from-[#8b8d90] via-[#d9dadb] to-[#4a4b4d]" />
          <span className="h-9 w-3 rounded-r-[2px] bg-linear-to-b from-[#77797c] via-[#eeeeec] to-[#3a3b3d]" />
        </span>
      </button>
    </span>
  );
}
