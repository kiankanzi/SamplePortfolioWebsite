"use client";

import { useSyncExternalStore } from "react";

let cached;
function detect() {
  if (cached !== undefined) return cached;
  try {
    const c = document.createElement("canvas");
    cached = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    cached = false;
  }
  return cached;
}

const noop = () => () => {};

// null on the server and during hydration, then true or false.
export function useWebGL() {
  return useSyncExternalStore(noop, detect, () => null);
}
