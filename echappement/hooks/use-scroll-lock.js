"use client";

import { useEffect } from "react";

// Holds the page still while a sheet or drawer is open, including Lenis, which scrolls the
// window itself and so ignores overflow: hidden.
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    root.style.setProperty("--scrollbar-w", `${window.innerWidth - root.clientWidth}px`);
    root.style.overflow = "hidden";
    window.__lenis?.stop();
    return () => {
      root.style.overflow = "";
      root.style.removeProperty("--scrollbar-w");
      window.__lenis?.start();
    };
  }, [active]);
}
