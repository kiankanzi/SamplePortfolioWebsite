"use client";

import { useEffect, useRef } from "react";
import { MARK_R, MARK_RIBBON, MARK_VIEWBOX } from "@/lib/brand";

/*
  First-visit preloader: on a dotted ground the Ravand mark appears as a faint outline and fills
  in along its own 45-degree diagonal as loading runs (000% to 100%), then flies into the header
  logo while the screen lifts away. Skipped on later visits in the same session and under reduced
  motion (see the head script).

  It is played by a small script in the page itself (lib/preloader-script.ts), not from here, so
  it starts with the first paint instead of after all of the site's scripts have arrived: on a
  slow phone that would keep a finished page covered for seconds. React only owns the element,
  and leaves alone what the script has already changed on it (suppressHydrationWarning).
*/
export function Preloader() {
  const ref = useRef<HTMLDivElement>(null);

  // React makes a new copy when the language changes; scripts it inserts do not run by themselves.
  useEffect(() => {
    if (ref.current && ref.current.dataset.played === undefined) window.playPreloader?.();
  }, []);

  return (
    <div id="preloader" ref={ref} aria-hidden="true" suppressHydrationWarning>
      <div className="pv-stack">
        <div className="pv-mark">
          {["pv-ghost", "pv-fill"].map((c) => (
            <svg key={c} viewBox={MARK_VIEWBOX} className={c}>
              <path d={MARK_RIBBON} />
              <path d={MARK_R} />
            </svg>
          ))}
        </div>
        <div className="pv-meta">
          <span>LOADING</span>
          <span className="pv-track">
            <span />
          </span>
          <span className="pv-num" suppressHydrationWarning>
            000%
          </span>
        </div>
      </div>
    </div>
  );
}
