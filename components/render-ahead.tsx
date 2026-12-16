"use client";

import { useEffect } from "react";
import { onReady } from "@/lib/ready";

const PENDING = "main > section:not(:first-child):not([data-rendered]), body > footer:not([data-rendered])";

/*
  On the first page load, sections below the first screen skip layout and paint
  (html.cv-init, see globals.css), so the page appears sooner. Once the page is ready
  this lifts that again, one section per idle moment, so no single task runs long.
  Anything that may scroll somewhere first (a press, a key, a #hash in the address)
  lifts it all at once, so anchors and scroll positions always see the real layout.
  Pages reached by client navigation never skip anything.
*/
export function RenderAhead() {
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("cv-init")) return;
    let id = 0;
    let done = false;
    const liftAll = () => {
      if (done) return;
      done = true;
      root.classList.remove("cv-init");
      window.removeEventListener("pointerdown", liftAll, true);
      window.removeEventListener("keydown", liftAll, true);
    };
    if (window.location.hash) {
      liftAll();
      return;
    }
    const idle = (fn: () => void) =>
      typeof requestIdleCallback === "function" ? requestIdleCallback(fn, { timeout: 250 }) : window.setTimeout(fn, 30);
    const next = () => {
      if (done) return;
      const el = document.querySelector(PENDING);
      if (!el) return liftAll();
      el.setAttribute("data-rendered", "");
      id = idle(next);
    };
    // Start once the first-screen entrance has played, so its frames stay free.
    let wait = 0;
    const stop = onReady(() => {
      wait = window.setTimeout(() => (id = idle(next)), 1100);
    });
    window.addEventListener("pointerdown", liftAll, true);
    window.addEventListener("keydown", liftAll, true);
    return () => {
      stop();
      clearTimeout(wait);
      if (typeof cancelIdleCallback === "function") cancelIdleCallback(id);
      else clearTimeout(id);
      liftAll();
    };
  }, []);
  return null;
}
