"use client";

import { useEffect, useRef } from "react";
import { isLite, slowTick } from "@/lib/lite";
import { onReady } from "@/lib/ready";

/*
  Light "ink mode" dot-matrix field: drifting regions of cells, blue
  signals running along the rows like current through a circuit, tracking
  boxes with live coordinates and rays to a target. The target follows the
  pointer inside the hero and rests on the element marked [data-field-anchor].
*/

// Light ink on the dark page; the accent is the bright tint of #074098.
// Ink and accent follow the page theme (light ink on the dark page, dark ink on light).
let INK = "214,224,245";
let ACCENT = "91,143,240";
let themeLight = false;
const syncTheme = () => {
  const light = document.documentElement.dataset.theme === "light";
  if (light === themeLight) return false;
  themeLight = light;
  INK = light ? "11,11,15" : "214,224,245";
  ACCENT = light ? "7,64,152" : "91,143,240";
  return true;
};
const CW = 9; // cell spacing, CSS px
const CH = 12;

// Small deterministic value noise.
function hash(x: number, y: number, seed: number) {
  let h = x * 374761393 + y * 668265263 + seed * 982451653;
  h = (h ^ (h >>> 13)) * 1274126177;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function smooth(t: number) {
  return t * t * (3 - 2 * t);
}
function noise(x: number, y: number, seed: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = smooth(x - xi);
  const yf = smooth(y - yi);
  const a = hash(xi, yi, seed);
  const b = hash(xi + 1, yi, seed);
  const c = hash(xi, yi + 1, seed);
  const d = hash(xi + 1, yi + 1, seed);
  return a + (b - a) * xf + (c - a) * yf + (a - b - c + d) * xf * yf;
}

type Signal = { col: number; row: number; len: number; born: number; dur: number };
type Point = { col: number; row: number; born: number };

export function CircuitField({
  className = "",
  topClear = 0,
  statusY = 24,
}: {
  className?: string;
  /** Keep boxes, labels and signals below this many px (e.g. under a fixed header). */
  topClear?: number;
  /** Vertical position of the "TRACKING" status tag. */
  statusY?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas?.parentElement;
    if (!canvas || !host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = isLite();
    const mono =
      getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim() ||
      "monospace";

    let W = 0;
    let H = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    let level = new Float32Array(0); // cell brightness 0..1, 0 = off
    const base = document.createElement("canvas");
    const bctx = base.getContext("2d");
    let lastBase = -1e9;

    let signals: Signal[] = [];
    let points: Point[] = [];
    let focus = { idx: -1, born: 0 };
    let lastPointSwap = 0;
    let lastFocus = 0;

    const target = { x: 0, y: 0 };
    let anchorPos = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0, at: -1e9 };
    let raf = 0;
    let visible = true;
    // The field boots once the page is ready (after the preloader or a page transition);
    // until then it requests no frames at all.
    let t0 = Infinity;
    let ready = false;

    const anchor = () => {
      const el = host.querySelector<HTMLElement>("[data-field-anchor]");
      const hr = host.getBoundingClientRect();
      if (!el) return { x: W * 0.3, y: H * 0.5 };
      const r = el.getBoundingClientRect();
      return { x: r.left - hr.left + r.width / 2, y: r.top - hr.top + r.height / 2 };
    };

    const isOn = (c: number, r: number) =>
      c >= 0 && r >= 0 && c < cols && r < rows && level[r * cols + c] > 0;

    const computeLevels = (time: number) => {
      const drift = reduced ? 0 : time * 0.00002;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v =
            0.62 * noise(c / 26 + drift, r / 15, 3) +
            0.38 * noise(c / 9 - drift * 1.6, r / 6, 7);
          level[r * cols + c] = v > 0.5 && hash(c, r, 11) > 0.08 ? (v - 0.5) * 2 : 0;
        }
      }
    };

    const drawBase = (time: number) => {
      if (!bctx) return;
      computeLevels(time);
      bctx.clearRect(0, 0, base.width, base.height);
      // Faint grid.
      bctx.strokeStyle = `rgba(${INK},0.045)`;
      bctx.lineWidth = 1;
      bctx.beginPath();
      for (let x = 0; x < W; x += 120) {
        bctx.moveTo(Math.round(x * dpr) + 0.5, 0);
        bctx.lineTo(Math.round(x * dpr) + 0.5, H * dpr);
      }
      for (let y = 0; y < H; y += 120) {
        bctx.moveTo(0, Math.round(y * dpr) + 0.5);
        bctx.lineTo(W * dpr, Math.round(y * dpr) + 0.5);
      }
      bctx.stroke();
      // Resting cells, three brightness steps.
      const steps = [new Path2D(), new Path2D(), new Path2D()];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const v = level[r * cols + c];
          if (!v) continue;
          const s = v < 0.33 ? 0 : v < 0.66 ? 1 : 2;
          steps[s].rect((c * CW + 3) * dpr, (r * CH + 3) * dpr, 2.6 * dpr, 6 * dpr);
        }
      }
      [0.09, 0.16, 0.26].forEach((a, i) => {
        bctx.fillStyle = `rgba(${INK},${a})`;
        bctx.fill(steps[i]);
      });
    };

    const randomOnCell = (tries = 40) => {
      const firstRow = Math.min(rows - 1, Math.ceil(topClear / CH));
      for (let i = 0; i < tries; i++) {
        const c = Math.floor(Math.random() * cols);
        const r = firstRow + Math.floor(Math.random() * (rows - firstRow));
        if (isOn(c, r)) return { c, r };
      }
      return null;
    };

    const pointCount = () => Math.max(8, Math.round((24 * (W * H)) / (1280 * 720) * 0.6));

    const resetPoints = (now: number) => {
      points = [];
      const n = pointCount();
      for (let i = 0; i < n; i++) {
        const cell = randomOnCell();
        if (cell) points.push({ col: cell.c, row: cell.r, born: now - 2000 });
      }
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      W = rect.width;
      H = rect.height;
      // Phones and tablets draw at a lower density: the field is texture, not text.
      dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.25 : 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      base.width = canvas.width;
      base.height = canvas.height;
      cols = Math.ceil(W / CW);
      rows = Math.ceil(H / CH);
      level = new Float32Array(cols * rows);
      drawBase(performance.now() - t0);
      lastBase = performance.now();
      resetPoints(performance.now());
      anchorPos = anchor();
      target.x = anchorPos.x;
      target.y = anchorPos.y;
      if (reduced) draw(performance.now());
    };

    const box = (x: number, y: number, s: number, color: string, lw = 1) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lw * dpr;
      ctx.strokeRect((x - s / 2) * dpr + 0.5, (y - s / 2) * dpr + 0.5, s * dpr, s * dpr);
    };

    const tag = (text: string, x: number, y: number, alpha: number, boxed = false) => {
      ctx.direction = "ltr"; // Latin code labels, even on the RTL page
      ctx.textAlign = "left";
      ctx.font = `500 ${10 * dpr}px ${mono}`;
      ctx.textBaseline = "middle";
      const w = ctx.measureText(text).width / dpr;
      if (boxed) {
        ctx.fillStyle = themeLight ? "rgba(238,240,245,0.9)" : "rgba(5,6,10,0.85)";
        ctx.fillRect((x - 5) * dpr, (y - 9) * dpr, (w + 10) * dpr, 18 * dpr);
        ctx.strokeStyle = `rgba(${INK},${alpha * 0.6})`;
        ctx.lineWidth = dpr;
        ctx.strokeRect((x - 5) * dpr + 0.5, (y - 9) * dpr + 0.5, (w + 10) * dpr, 18 * dpr);
      }
      ctx.fillStyle = `rgba(${INK},${alpha})`;
      ctx.fillText(text, x * dpr, y * dpr);
    };

    const draw = (now: number) => {
      const time = now - t0;
      if (!(time >= 0)) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (syncTheme()) lastBase = -1e9; // theme changed: redraw the resting cells now
      // The regions drift about one cell every two seconds, so the lite tier recomputes them half as often.
      if (!reduced && now - lastBase > (lite ? 500 : 220)) {
        drawBase(time);
        lastBase = now;
      }

      // Target: follows the pointer for a while, otherwise rests on the anchor.
      const a = anchorPos;
      const following = now - pointer.at < 2500;
      const goal = following
        ? { x: pointer.x, y: Math.max(topClear + 16, pointer.y) }
        : {
            x: a.x + (reduced ? 0 : Math.sin(time / 1700) * 18),
            y: a.y + (reduced ? 0 : Math.cos(time / 2300) * 12),
          };
      const k = reduced ? 1 : following ? 0.16 : 0.04;
      target.x += (goal.x - target.x) * k;
      target.y += (goal.y - target.y) * k;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Boot scan: reveal the field from right to left (reading direction).
      const boot = reduced ? 1 : Math.min(1, time / 1100);
      if (boot < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(W * (1 - boot) * dpr, 0, W * boot * dpr, H * dpr);
        ctx.clip();
      }
      ctx.drawImage(base, 0, 0);
      if (boot < 1) {
        ctx.restore();
        ctx.fillStyle = `rgba(${ACCENT},0.5)`;
        ctx.fillRect(W * (1 - boot) * dpr, 0, 1.5 * dpr, H * dpr);
      }

      // Signals: runs of cells lighting up along a row.
      if (!reduced && signals.length < Math.max(6, Math.round(cols / 14)) && Math.random() < 0.18) {
        const cell = randomOnCell(12);
        if (cell)
          signals.push({
            col: cell.c,
            row: cell.r,
            len: 4 + Math.floor(Math.random() * 6),
            born: now,
            dur: 700 + Math.random() * 500,
          });
      }
      signals = signals.filter((s) => now - s.born < s.dur + 500);
      for (const s of signals) {
        const t = (now - s.born) / s.dur;
        const lit = Math.min(s.len, Math.floor(t * s.len));
        const fade = t > 1 ? 1 - (now - s.born - s.dur) / 500 : 1;
        for (let i = 0; i <= lit; i++) {
          const c = s.col - i; // travels in reading direction (right to left)
          if (!isOn(c, s.row)) continue;
          const head = i === lit && t <= 1;
          ctx.fillStyle = `rgba(${ACCENT},${(head ? 1 : 0.7) * fade})`;
          ctx.fillRect((c * CW + 3) * dpr, (s.row * CH + 1.5) * dpr, 2.6 * dpr, 9 * dpr);
        }
      }

      // Tracking points: swap one every so often, focus one at a time.
      if (!reduced && now - lastPointSwap > 1400 && points.length) {
        const cell = randomOnCell();
        if (cell) points[Math.floor(Math.random() * points.length)] = { col: cell.c, row: cell.r, born: now };
        lastPointSwap = now;
      }
      if (!reduced && now - lastFocus > 2600 && points.length) {
        focus = { idx: Math.floor(Math.random() * points.length), born: now };
        lastFocus = now;
      }

      // Tracking overlay fades in once the boot scan has drawn the field.
      ctx.globalAlpha = reduced ? 1 : Math.min(1, Math.max(0, (time - 1000) / 600));

      // Rays from every point to the target.
      ctx.strokeStyle = `rgba(${INK},0.13)`;
      ctx.lineWidth = dpr;
      ctx.beginPath();
      for (const p of points) {
        const x = p.col * CW + 4.3;
        const y = p.row * CH + 6;
        ctx.moveTo(x * dpr, y * dpr);
        ctx.lineTo(target.x * dpr, target.y * dpr);
      }
      ctx.stroke();

      points.forEach((p, i) => {
        const x = p.col * CW + 4.3;
        const y = p.row * CH + 6;
        const age = Math.min(1, (now - p.born) / 400);
        const focused = i === focus.idx && now - focus.born < 1400;
        const s = focused ? 26 : 13;
        if (focused) {
          // Light the cells inside the focused box.
          for (let dc = -1; dc <= 1; dc++)
            for (let dr = -1; dr <= 1; dr++)
              if (isOn(p.col + dc, p.row + dr)) {
                ctx.fillStyle = `rgba(${ACCENT},0.85)`;
                ctx.fillRect(((p.col + dc) * CW + 3) * dpr, ((p.row + dr) * CH + 1.5) * dpr, 2.6 * dpr, 9 * dpr);
              }
        }
        box(x, y, s * (0.6 + 0.4 * age), focused ? `rgba(${ACCENT},0.9)` : `rgba(${INK},${0.45 * age})`);
        if (i < 6) {
          tag(`X ${Math.round(x)} Y ${Math.round(y)}`, x + s / 2 + 6, y + s / 2 + 4, 0.5 * age);
        }
      });

      // The target itself.
      const ts = 30;
      ctx.strokeStyle = `rgba(${ACCENT},0.95)`;
      ctx.lineWidth = 1.5 * dpr;
      const tx = target.x * dpr;
      const ty = target.y * dpr;
      const h = (ts / 2) * dpr;
      const l = 8 * dpr;
      ctx.beginPath();
      for (const [sx, sy] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        ctx.moveTo(tx + sx * h, ty + sy * h - sy * l);
        ctx.lineTo(tx + sx * h, ty + sy * h);
        ctx.lineTo(tx + sx * h - sx * l, ty + sy * h);
      }
      ctx.stroke();
      ctx.fillStyle = `rgb(${ACCENT})`;
      ctx.fillRect(tx - 1.5 * dpr, ty - 1.5 * dpr, 3 * dpr, 3 * dpr);
      tag(following ? "TRACK" : "LOCK", target.x + ts / 2 + 8, target.y - ts / 2 - 2, 0.75, true);

      tag(`TRACKING ${points.length} POINTS`, 24, statusY, 0.7, true);
      ctx.globalAlpha = 1;
    };

    // Phones and tablets redraw the field at 30 fps, on the beat they share with the particle
    // world, so the two land in the same frames and the page composites half as often.
    const loop = (now: number) => {
      if (!lite || slowTick(now)) draw(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (raf || reduced || !ready) return;
      raf = requestAnimationFrame(loop);
    };

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) return;
      pointer.x = x;
      pointer.y = y;
      pointer.at = performance.now();
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest("a,button,input,canvas[role=img]")) return;
      onMove(e);
      const c = Math.floor(pointer.x / CW);
      const r = Math.floor(pointer.y / CH);
      const now = performance.now();
      for (let i = -2; i <= 2; i++) {
        signals.push({ col: c + 3, row: r + i, len: 8 + Math.floor(Math.random() * 6), born: now, dur: 600 });
      }
      let best = -1;
      let bestD = Infinity;
      points.forEach((p, i) => {
        const d = Math.hypot(p.col * CW - pointer.x, p.row * CH - pointer.y);
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      focus = { idx: best, born: now };
      lastFocus = now;
    };

    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible) start();
    });
    io.observe(host);
    const onVis = () => {
      visible = !document.hidden;
      if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerdown", onDown);
    const stopReady = onReady(() => {
      t0 = performance.now();
      ready = true;
      start();
    });

    return () => {
      stopReady();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
    };
  }, [topClear, statusY]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
