"use client";

import { useLayoutEffect, useRef } from "react";

/*
  Content that settles into place the first time it is scrolled to.
  It is only ever hidden by this effect, and only while it is still below the fold: without
  JavaScript, with reduced motion, or already on screen, it is simply there. Opacity and
  transform only, so nothing around it moves.
*/
export function Reveal({ as: Tag = "div", delay = 0, children, ...props }) {
  const ref = useRef(null);
  const done = useRef(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (done.current || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight) {
      done.current = true;
      return;
    }
    el.style.opacity = "0";
    const io = new IntersectionObserver(
      ([entry]) => {
        // Also shown when it was jumped past (an anchor link, the End key).
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        io.disconnect();
        done.current = true;
        el.style.opacity = "";
        el.animate(
          [
            { opacity: 0, transform: "translateY(14px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 400, delay, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        );
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      el.style.opacity = "";
    };
  }, [delay]);

  return (
    <Tag ref={ref} {...props}>
      {children}
    </Tag>
  );
}
