"use client";

import { useEffect } from "react";

// Holds the page still while a sheet or drawer is open.
export function useScrollLock(active) {
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const bar = window.innerWidth - root.clientWidth;
    // Phones have no scrollbar to stand in for, and a variable on the root restyles the whole page.
    if (bar > 0) root.style.setProperty("--scrollbar-w", `${bar}px`);
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = "";
      if (bar > 0) root.style.removeProperty("--scrollbar-w");
    };
  }, [active]);
}
