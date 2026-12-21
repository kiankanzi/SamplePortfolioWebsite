"use client";

import { useEffect, useRef } from "react";
import { isLite, slowTick } from "@/lib/lite";
import { onReady } from "@/lib/ready";

/*
  Live studio time in Tehran, to the millisecond (a nod to niceunderground.xyz).
  It ticks only while it is on screen and the page is ready, so it costs nothing elsewhere.
  The box has a fixed size and is contained, so a new time lays out these few characters
  and nothing around them.
*/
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
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    let last = 0;
    let visible = false;
    let ready = false;
    // Phones and tablets: about 15 times a second, in the frames the canvases draw in.
    const lite = isLite();
    const tick = (now: number) => {
      raf = 0;
      if (lite ? slowTick(now) && now - last > 60 : now - last > 47) {
        const d = new Date();
        el.textContent = `${fmt.format(d)}.${String(d.getMilliseconds()).padStart(3, "0")}`;
        last = now;
      }
      if (visible && ready) raf = requestAnimationFrame(tick);
    };
    const run = () => {
      if (visible && ready && !raf) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(el);
    const stopReady = onReady(() => {
      ready = true;
      run();
    });
    return () => {
      io.disconnect();
      stopReady();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <span ref={ref} className={`block h-[1.5em] leading-[1.5] tabular-nums contain-strict ${className}`} suppressHydrationWarning>
      --:--:--.---
    </span>
  );
}
