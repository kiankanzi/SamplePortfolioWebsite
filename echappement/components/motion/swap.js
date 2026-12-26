"use client";

import { useLayoutEffect, useState } from "react";
import { useAnimate } from "motion/react-mini";

/*
  One thing taking the place of another in the same spot: the old one is gone quickly, the new
  one glides in from `shift` pixels to the side. Change it again halfway and it carries on from
  where it is. On Motion's small core (`useAnimate`), which hands transform and opacity to the
  browser; with reduced motion the change simply happens.
*/
export function Swap({ id, shift = 0, className = "", children }) {
  const [scope, animate] = useAnimate();
  const [items, setItems] = useState([{ id, children }]);
  const current = items[items.length - 1];
  if (current.id !== id) setItems([current, { id, children }]);

  useLayoutEffect(() => {
    if (items.length < 2) return;
    const [leaving, entering] = scope.current.children;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!still) {
      animate(leaving, { opacity: 0 }, { duration: 0.22, ease: "linear" });
      animate(entering, { opacity: [0, 1], transform: [`translateX(${shift}px)`, "none"] }, { duration: 0.6, ease: [0.22, 1, 0.36, 1] });
    }
    const done = setTimeout(() => setItems((all) => all.slice(-1)), still ? 0 : 650);
    return () => clearTimeout(done);
  }, [items, shift, scope, animate]);

  return (
    <div ref={scope} className={className}>
      {items.map((item, i) => (
        <div key={item.id} className="absolute inset-0" aria-hidden={i < items.length - 1 || undefined}>
          {item.children}
        </div>
      ))}
    </div>
  );
}
