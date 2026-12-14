"use client";

import { useLayoutEffect } from "react";
import type { Locale } from "@/lib/content";

/*
  Switching language re-renders the root layout, and React resets the attributes on
  <html> that it does not manage itself: the theme (data-theme) and the runtime classes
  (js, is-ready, lenis, lg-refract…). This keeps a snapshot of them and puts them back
  in the same commit, before paint, so nothing flashes.
*/
let saved: { cls: string[]; theme: string } | null = null;

export function RootSync({ locale }: { locale: Locale }) {
  useLayoutEffect(() => {
    const root = document.documentElement;
    if (saved) {
      root.dataset.theme = saved.theme;
      saved.cls.forEach((c) => root.classList.add(c));
    }
    const snap = () => {
      if (!root.dataset.theme) return; // the reset itself is not a state to keep
      saved = { cls: [...root.classList].filter((c) => !c.endsWith("_variable")), theme: root.dataset.theme };
    };
    snap();
    const mo = new MutationObserver(snap);
    mo.observe(root, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => mo.disconnect();
  }, [locale]);
  return null;
}
