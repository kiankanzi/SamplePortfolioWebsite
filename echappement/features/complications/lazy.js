"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { useInView } from "@/hooks/use-in-view";

const INSTRUMENTS = {
  chronograph: dynamic(() => import("./chronograph").then((m) => m.Chronograph), { ssr: false, loading: () => null }),
  moon: dynamic(() => import("./moon-phase").then((m) => m.MoonPhase), { ssr: false, loading: () => null }),
  gmt: dynamic(() => import("./gmt").then((m) => m.Gmt), { ssr: false, loading: () => null }),
  calendar: dynamic(() => import("./perpetual-calendar").then((m) => m.PerpetualCalendar), { ssr: false, loading: () => null }),
  tourbillon: dynamic(() => import("./tourbillon").then((m) => m.Tourbillon), { ssr: false, loading: () => null }),
};
// Room each one takes, so nothing below moves when it arrives.
const ROOM = {
  chronograph: "min-h-[calc(100vw+11rem)] sm:min-h-[46rem]",
  moon: "min-h-[calc(100vw+36rem)] sm:min-h-[46rem]",
  gmt: "min-h-[calc(100vw+19rem)] sm:min-h-[53rem]",
  calendar: "min-h-[calc(100vw+43rem)] sm:min-h-[75rem]",
  tourbillon: "min-h-[calc(100vw+25rem)] sm:min-h-[59rem]",
};

// Each instrument is its own download, fetched when the visitor is about one screen away.
export function LazyInstrument({ name }) {
  const box = useRef(null);
  const { seen } = useInView(box, { rootMargin: "900px" });
  const Part = INSTRUMENTS[name];
  return (
    <div ref={box} className={ROOM[name]}>
      {seen && <Part />}
    </div>
  );
}
