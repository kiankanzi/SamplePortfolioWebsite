"use client";

import { useEffect, useRef } from "react";

/* Live studio time in Tehran, to the millisecond (a nod to niceunderground.xyz). */
export function LocalClock({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Tehran",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last > 47 && ref.current) {
        const d = new Date();
        ref.current.textContent = `${fmt.format(d)}.${String(d.getMilliseconds()).padStart(3, "0")}`;
        last = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <span ref={ref} className={`tabular-nums ${className}`} suppressHydrationWarning>
      --:--:--.---
    </span>
  );
}
