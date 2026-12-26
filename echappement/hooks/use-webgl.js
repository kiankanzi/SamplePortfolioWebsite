"use client";

import { useSyncExternalStore } from "react";

let cached;

/*
  Whether this browser can draw in 3D. Finding out means starting the graphics driver, which a
  phone can feel, so pages that offer 3D behind a button ask when the button is pressed.
*/
export function hasWebGL() {
  if (cached !== undefined) return cached;
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    cached = Boolean(gl);
    // Browsers allow only a few live contexts: hand this one back.
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    cached = false;
  }
  return cached;
}

const noop = () => () => {};

// For pages whose whole purpose is 3D. null on the server and during hydration, then true or false.
export function useWebGL() {
  return useSyncExternalStore(noop, hasWebGL, () => null);
}
