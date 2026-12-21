"use client";

import { useEffect, useState } from "react";

/*
  Tracks whether an element is near the viewport.
  `seen` latches true the first time it is, so heavy content mounts once and stays mounted;
  `inView` follows the element, so animation loops can pause while it is off screen.
*/
export function useInView(ref, { rootMargin = "200px" } = {}) {
  const [state, setState] = useState({ inView: false, seen: false });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      // No observer (very old browsers): treat the element as visible on the next frame.
      const frame = requestAnimationFrame(() => setState({ inView: true, seen: true }));
      return () => cancelAnimationFrame(frame);
    }
    const io = new IntersectionObserver(
      ([entry]) => setState((s) => ({ inView: entry.isIntersecting, seen: s.seen || entry.isIntersecting })),
      { rootMargin },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);
  return state;
}
