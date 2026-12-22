"use client";

import { useEffect, useRef } from "react";

/*
  The Moon as a lit sphere, drawn pixel by pixel on a small canvas: a height map of seas and
  craters made once, then shaded from the Sun's direction whenever the phase changes (about
  4 ms). The features are invented in the spirit of the near side; they are not a map.
*/
const N = 260;
let relief;

function random(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function makeRelief() {
  const rnd = random(1969);
  const tone = new Float32Array(N * N).fill(1);
  const height = new Float32Array(N * N);
  const R = N / 2 - 2;
  const seas = [[-0.3, -0.42, 0.34], [-0.52, -0.05, 0.36], [0.2, -0.36, 0.22], [0.36, -0.12, 0.26], [0.66, -0.22, 0.13], [-0.28, 0.32, 0.22], [0.54, 0.12, 0.17], [-0.62, 0.3, 0.12]];
  const craters = Array.from({ length: 190 }, () => {
    const r = Math.sqrt(rnd()) * 0.97;
    const a = rnd() * Math.PI * 2;
    return [Math.cos(a) * r, Math.sin(a) * r, 0.008 + rnd() ** 4 * 0.075];
  });
  craters.push([-0.1, 0.68, 0.07], [-0.34, -0.1, 0.05], [-0.62, -0.38, 0.035]);
  const wobble = Array.from({ length: 26 }, () => [rnd() * 34 + 4, rnd() * 34 + 4, rnd() * 6.3]);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = (x - N / 2) / R;
      const v = (y - N / 2) / R;
      if (u * u + v * v > 1) continue;
      const k = y * N + x;
      let noise = 0;
      for (const [fx, fy, p] of wobble) noise += Math.sin(u * fx + v * fy + p) / (fx + fy);
      let sea = 0;
      for (const [cx, cy, r] of seas) sea = Math.max(sea, Math.min(1, Math.max(0, (r - Math.hypot(u - cx, v - cy) + noise * 0.24) * 5.5)));
      tone[k] = 0.86 - sea * 0.36 + noise * 0.16;
      height[k] = noise * 0.05 * (1 - sea * 0.8);
      for (const [cx, cy, r] of craters) {
        const d = Math.hypot(u - cx, v - cy) / r;
        if (d > 1.7) continue;
        height[k] += r * (d < 1 ? (d * d - 1) * 0.55 + 0.16 * d : 0.16 * Math.max(0, 1.7 - d));
        if (r > 0.045) tone[k] += Math.max(0, 1 - Math.abs(d - 0.9)) * 0.08;
      }
    }
  }
  return { tone, height, R };
}

export function MoonGlobe({ phase, className = "" }) {
  const canvas = useRef(null);
  useEffect(() => {
    relief ??= makeRelief();
    const { tone, height, R } = relief;
    const ctx = canvas.current.getContext("2d");
    const img = ctx.createImageData(N, N);
    // The Sun goes round: behind the Moon at new, behind us at full, from the right while it waxes.
    const a = phase * Math.PI * 2;
    const [sx, sz] = [Math.sin(a), -Math.cos(a)];
    for (let y = 1; y < N - 1; y++) {
      for (let x = 1; x < N - 1; x++) {
        const u = (x - N / 2) / R;
        const v = (y - N / 2) / R;
        const rr = u * u + v * v;
        if (rr > 1.02) continue;
        const k = y * N + x;
        const nz = Math.sqrt(Math.max(0, 1 - rr));
        const hx = (height[k + 1] - height[k - 1]) * R * 0.5;
        const light = (u - hx * 1.4) * sx + nz * sz;
        // The Moon is dusty: it keeps its brightness to the edge instead of fading like a ball.
        const lit = light > 0 ? Math.min(1, light * 1.9) ** 0.8 : 0;
        const shine = tone[k] * (lit * 0.98 + 0.028);
        const p = k * 4;
        img.data[p] = 246 * shine;
        img.data[p + 1] = 238 * shine;
        img.data[p + 2] = 220 * shine;
        img.data[p + 3] = 255 * Math.min(1, Math.max(0, (1.005 - rr) * R * 0.5));
      }
    }
    ctx.putImageData(img, 0, 0);
  }, [phase]);
  return <canvas ref={canvas} width={N} height={N} aria-hidden className={className} />;
}
