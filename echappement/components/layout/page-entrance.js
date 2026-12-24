"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/*
  A short fade when the visitor moves to another page, for browsers without View Transitions
  (the others animate the change itself: see "Route transitions" in styles/motion.css). The first page load is left alone, so
  nothing delays its first paint. Opacity only: a transform here would capture the fixed
  drawers and sticky columns inside the page.
*/
export function PageEntrance() {
  const pathname = usePathname();
  const previous = useRef(pathname);

  useLayoutEffect(() => {
    if (previous.current === pathname) return;
    previous.current = pathname;
    if (document.startViewTransition) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animation = document.getElementById("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "cubic-bezier(0.3, 0, 0.2, 1)" });
    return () => animation?.cancel();
  }, [pathname]);

  return null;
}
