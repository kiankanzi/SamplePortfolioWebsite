"use client";

import { useEffect, useRef } from "react";

/*
  Calls draw(now) on every frame while `running`. Draw functions write straight to elements
  (ref.current.style), never to React state, so an instrument costs a transform per hand.
*/
export function useFrameLoop(draw, running) {
  const fn = useRef(draw);
  useEffect(() => {
    fn.current = draw;
  });
  useEffect(() => {
    if (!running) return;
    let id;
    const step = (now) => {
      fn.current(now);
      id = requestAnimationFrame(step);
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [running]);
}
