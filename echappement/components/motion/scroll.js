"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { inView, scroll } from "motion";
import { animate } from "motion/mini";

/*
  Scroll-linked motion for the homepage, on Motion (motion.dev). Both pieces animate transform
  and opacity through the browser's own animation engine, so scrolling never waits for them.
*/

const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/*
  A picture that travels a little slower than the page. `by` is the distance in percent of its
  own height, so it needs that much spare height inside its frame. Motion hands this to the
  browser's scroll timeline where there is one and only listens to scrolling where there is not.
*/
export function Drift({ by = 6, from = "enter", className = "", children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (still()) return;
    const el = ref.current;
    // An opening picture starts where the page starts; the others are centred as they pass.
    const range = from === "top" ? ["start start", "end start"] : ["start end", "end start"];
    const path = from === "top" ? [0, by] : [-by, by];
    const travel = animate(el, { transform: path.map((p) => `translateY(${p}%)`) }, { ease: "linear", duration: 1 });
    const stop = scroll(travel, { target: el.parentElement, offset: range });
    return () => {
      stop();
      travel.cancel();
    };
  }, [by, from]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

/*
  A dark band that opens as it arrives: two strips in the colour of the page before it, one down
  each side, draw back to the edges while the band comes into view. They are the size of the page
  margin and only ever scale, so nothing in the band is laid out or painted again.
*/
export function Widen() {
  const ref = useRef(null);
  useEffect(() => {
    if (still()) return;
    const el = ref.current;
    const open = animate(el.children, { transform: ["scaleX(1)", "scaleX(0)"] }, { ease: "linear", duration: 1 });
    const stop = scroll(open, { target: el, offset: ["start end", "start start"] });
    return () => {
      stop();
      open.cancel();
    };
  }, []);
  return (
    <div ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-10">
      <span className="absolute inset-y-0 left-0 w-[var(--gutter)] origin-left scale-x-0 bg-ivory" />
      <span className="absolute inset-y-0 right-0 w-[var(--gutter)] origin-right scale-x-0 bg-ivory" />
    </div>
  );
}

/*
  Content that settles into place the first time it is reached. It is only ever hidden here, in
  the browser, and only while it is still below the fold: without JavaScript, with reduced
  motion or already on screen it is simply there.
    group   the direct children arrive one shortly after the other
    from    "below" or "left" / "right" for pictures that come in from their side
*/
const START = { below: "translateY(28px)", left: "translateX(-36px)", right: "translateX(36px)", none: "none" };

export function Rise({ as: Tag = "div", group = false, from = "below", delay = 0, children, ...props }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el.dataset.risen || still() || el.getBoundingClientRect().top < window.innerHeight) return;
    const items = group ? [...el.children] : [el];
    items.forEach((i) => (i.style.opacity = "0"));
    const show = () => {
      el.dataset.risen = "1";
      items.forEach((item, i) => {
        item.style.opacity = "";
        // The gaps shrink as the group goes on, so it reads as one movement.
        animate(item, { opacity: [0, 1], transform: [START[from], "none"] }, { duration: 0.8, delay: delay + 0.32 * (1 - 0.72 ** i), ease: [0.22, 1, 0.36, 1] });
      });
    };
    // The margin reaches far above the window: whatever has been jumped past, with the End key or
    // a link into the page, counts as seen too, so nothing is ever left hidden.
    const stop = inView(el, show, { margin: "100000px 0px -8% 0px" });
    return () => {
      stop();
      items.forEach((i) => (i.style.opacity = ""));
    };
  }, [delay, from, group]);
  return (
    <Tag ref={ref} {...props}>
      {children}
    </Tag>
  );
}
