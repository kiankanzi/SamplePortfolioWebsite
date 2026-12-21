"use client";

/*
  The lite tier: phones and tablets (touch-first devices and narrow screens). The head
  script (lib/ready.ts) marks them with html.fx-lite before first paint. There,
  globals.css drops the layers a phone GPU pays most for (blur behind cards and at the
  screen edges, grain motion, blurred entrances), and the canvas loops draw their
  ambient motion on the shared 30 fps beat below.
*/
export const isLite = () => document.documentElement.classList.contains("fx-lite");

/*
  A shared 30 fps beat for ambient canvas motion. Every animation-frame callback in one
  frame receives the same timestamp, so all loops that ask agree on which frames to draw
  and the page composites 30 times a second at rest. Loops that each skipped frames on
  their own would interleave and still fill every frame.
*/
let beat = -1e9;
export function slowTick(now: number) {
  if (now === beat) return true;
  if (now - beat < 30) return false;
  beat = now;
  return true;
}

/* Per-frame easing that covers the same distance in the same time at any frame rate:
   k is the share covered in one 60 fps frame, f the frame's length in 60 fps frames. */
export const ease = (k: number, f: number) => 1 - Math.pow(1 - k, f);
