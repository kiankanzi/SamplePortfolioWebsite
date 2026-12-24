"use client";

/*
  Adapted from "Tilted Card" by React Bits (https://reactbits.dev, © David Haz, licence in this
  folder). Kept: the pointer-following tilt, its spring and the depth layers. Left out: the
  flip, glare, shadow, tooltip, floating and gyroscope. The spring is critically damped here, so
  the card settles without a bounce, and frames are drawn only while it is moving.
*/
import { useEffect, useRef } from "react";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const step = (state, key, target, omega, dt) => {
  const velocity = `v${key}`;
  const steps = Math.max(1, Math.ceil(dt / (1 / 240)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    state[velocity] += (omega * omega * (target - state[key]) - 2 * omega * state[velocity]) * h;
    state[key] += state[velocity] * h;
  }
  if (Math.abs(target - state[key]) < 0.001 && Math.abs(state[velocity]) < 0.01) {
    state[key] = target;
    state[velocity] = 0;
    return false;
  }
  return true;
};

/* Something that sits in front of (or behind) the card's own plane. */
export function TiltedCardLayer({ depth = 20, className = "", children }) {
  return (
    <div data-depth={depth} className={className}>
      {children}
    </div>
  );
}

export function TiltedCard({ amplitude = 7, scaleOnHover = 1, omega = 7, perspective = 1100, className = "", children }) {
  const figure = useRef(null);
  const body = useRef(null);

  useEffect(() => {
    const box = figure.current;
    const card = body.current;
    // Something to do with a mouse. Touch screens and reduced motion get a still picture.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = [...card.querySelectorAll("[data-depth]")].map((el) => [el, Number(el.dataset.depth)]);
    const state = { rx: 0, vrx: 0, ry: 0, vry: 0, lift: 0, vlift: 0 };
    const pointer = { x: 0, y: 0, inside: false };
    let raf = 0;
    let last = 0;

    const frame = (now) => {
      raf = 0;
      const dt = clamp((now - last) / 1000 || 0, 0, 0.05);
      last = now;
      let busy = step(state, "rx", pointer.inside ? -pointer.y * amplitude : 0, omega, dt);
      busy = step(state, "ry", pointer.inside ? pointer.x * amplitude : 0, omega, dt) || busy;
      busy = step(state, "lift", pointer.inside ? 1 : 0, omega, dt) || busy;
      card.style.transform = `rotateX(${state.rx.toFixed(3)}deg) rotateY(${state.ry.toFixed(3)}deg) scale(${(1 + (scaleOnHover - 1) * state.lift).toFixed(4)})`;
      // Written to each layer directly: a custom property on the card would restyle everything in it.
      const px = Math.sin((state.ry * Math.PI) / 180);
      const py = -Math.sin((state.rx * Math.PI) / 180);
      for (const [el, depth] of layers) el.style.transform = `translate3d(${(px * depth).toFixed(2)}px, ${(py * depth).toFixed(2)}px, 0)`;
      if (busy) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const onMove = (e) => {
      const r = box.getBoundingClientRect();
      pointer.x = clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -1, 1);
      pointer.y = clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1, -1, 1);
      pointer.inside = true;
      wake();
    };
    const onLeave = () => {
      pointer.inside = false;
      wake();
    };
    box.addEventListener("pointermove", onMove, { passive: true });
    box.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      box.removeEventListener("pointermove", onMove);
      box.removeEventListener("pointerleave", onLeave);
    };
  }, [amplitude, omega, scaleOnHover]);

  return (
    <div ref={figure} className={className} style={{ perspective }}>
      <div ref={body} className="h-full w-full">
        {children}
      </div>
    </div>
  );
}
