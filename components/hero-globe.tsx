"use client";

import { useEffect, useRef } from "react";

/*
  Dotted globe with animated connection arcs, drawn on a 2D canvas.
  Land dots come from a 720x360 land mask (public/globe/land.png).
  Drag to turn it; it slowly turns on its own and rests under reduced motion.
*/

type City = { name: string; lat: number; lon: number };

const CITIES: City[] = [
  { name: "TEHRAN", lat: 35.69, lon: 51.39 },
  { name: "DUBAI", lat: 25.2, lon: 55.27 },
  { name: "ISTANBUL", lat: 41.01, lon: 28.97 },
  { name: "BERLIN", lat: 52.52, lon: 13.4 },
  { name: "LONDON", lat: 51.51, lon: -0.13 },
  { name: "PARIS", lat: 48.86, lon: 2.35 },
  { name: "TORONTO", lat: 43.65, lon: -79.38 },
  { name: "NEW YORK", lat: 40.71, lon: -74.0 },
  { name: "SAO PAULO", lat: -23.55, lon: -46.63 },
  { name: "LAGOS", lat: 6.52, lon: 3.38 },
  { name: "NAIROBI", lat: -1.29, lon: 36.82 },
  { name: "MUMBAI", lat: 19.08, lon: 72.88 },
  { name: "SINGAPORE", lat: 1.35, lon: 103.82 },
  { name: "TOKYO", lat: 35.68, lon: 139.69 },
  { name: "SYDNEY", lat: -33.87, lon: 151.21 },
  { name: "CAIRO", lat: 30.04, lon: 31.24 },
  { name: "DOHA", lat: 25.29, lon: 51.53 },
  { name: "BAKU", lat: 40.41, lon: 49.87 },
];
const HUB = 0;

const INK = "11,11,15";
const ACCENT = "7,64,152"; // #074098
const ROWS = 110;
const TILT = 0.36; // radians, how far the north pole leans toward the viewer
const SPIN = 0.00009; // radians per ms

type Vec = [number, number, number];

function toVec(lat: number, lon: number): Vec {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return [Math.cos(la) * Math.sin(lo), Math.sin(la), Math.cos(la) * Math.cos(lo)];
}

function slerp(a: Vec, b: Vec, t: number): Vec {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  if (om < 1e-6) return a;
  const s = Math.sin(om);
  const k1 = Math.sin((1 - t) * om) / s;
  const k2 = Math.sin(t * om) / s;
  return [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
}

type Arc = { from: number; to: number; pts: Vec[]; born: number; dur: number };

export function HeroGlobe({ className = "", intensity = 1 }: { className?: string; intensity?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mono =
      getComputedStyle(document.documentElement).getPropertyValue("--font-jetbrains").trim() ||
      "monospace";

    let dots = new Float32Array(0);
    const cityVecs = CITIES.map((c) => toVec(c.lat, c.lon));
    let arcs: Arc[] = [];
    let lastSpawn = 0;

    let size = 0;
    let dpr = 1;
    // Start with Tehran turned toward the viewer, a little to the right.
    let rot = (-CITIES[HUB].lon * Math.PI) / 180 + 0.35;
    let tilt = TILT;
    let vel = reduced ? 0 : SPIN;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let raf = 0;
    let visible = true;
    let prev = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = rect.width;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.width * dpr);
      if (reduced) draw(performance.now());
    };

    const project = (v: Vec, out: number[]) => {
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const x1 = v[0] * c + v[2] * s;
      const z1 = -v[0] * s + v[2] * c;
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const y2 = v[1] * ct - z1 * st;
      const z2 = v[1] * st + z1 * ct;
      out[0] = x1;
      out[1] = y2;
      out[2] = z2;
    };

    const spawnArc = (now: number) => {
      // Pick endpoints that are on the visible side, favouring the hub.
      const p = [0, 0, 0];
      const front: number[] = [];
      cityVecs.forEach((v, i) => {
        project(v, p);
        if (p[2] > 0.15) front.push(i);
      });
      if (front.length < 2) return;
      const useHub = front.includes(HUB) && Math.random() < 0.6;
      const from = useHub ? HUB : front[Math.floor(Math.random() * front.length)];
      let to = from;
      let guard = 0;
      while ((to === from || arcs.some((a) => a.from === from && a.to === to)) && guard++ < 12) {
        to = front[Math.floor(Math.random() * front.length)];
      }
      if (to === from) return;
      const a = cityVecs[from];
      const b = cityVecs[to];
      const om = Math.acos(Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
      const h = 0.05 + 0.3 * (om / Math.PI);
      const pts: Vec[] = [];
      for (let k = 0; k <= 48; k++) {
        const t = k / 48;
        const v = slerp(a, b, t);
        const lift = 1 + h * Math.sin(Math.PI * t);
        pts.push([v[0] * lift, v[1] * lift, v[2] * lift]);
      }
      arcs.push({ from, to, pts, born: now, dur: 2600 + om * 900 });
    };

    const draw = (now: number) => {
      const W = canvas.width;
      const R = W * 0.43;
      const cx = W / 2;
      const cy = W / 2;
      ctx.clearRect(0, 0, W, W);

      // Globe body with a soft shadow.
      ctx.save();
      ctx.shadowColor = `rgba(${INK},0.10)`;
      ctx.shadowBlur = 60 * dpr;
      ctx.shadowOffsetY = 24 * dpr;
      const g = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(1, "#f3f3f6");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = `rgba(${INK},0.08)`;
      ctx.lineWidth = dpr;
      ctx.stroke();

      // Land dots, batched into depth buckets so each bucket is one fill.
      const buckets: Path2D[] = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
      const alphas = [0.07, 0.28, 0.55, 0.85].map((a) => a * intensity);
      const c = Math.cos(rot);
      const s = Math.sin(rot);
      const ct = Math.cos(tilt);
      const st = Math.sin(tilt);
      const r = 1.25 * dpr * (size / 560);
      for (let i = 0; i < dots.length; i += 3) {
        const x = dots[i];
        const y = dots[i + 1];
        const z = dots[i + 2];
        const x1 = x * c + z * s;
        const z1 = -x * s + z * c;
        const y2 = y * ct - z1 * st;
        const z2 = y * st + z1 * ct;
        const b = z2 < 0 ? 0 : z2 < 0.35 ? 1 : z2 < 0.7 ? 2 : 3;
        if (b === 0 && (i / 3) % 2 === 1) continue; // thinner back side
        const px = cx + x1 * R;
        const py = cy - y2 * R;
        const rr = b === 0 ? r * 0.8 : r * (0.75 + 0.25 * z2);
        buckets[b].moveTo(px + rr, py);
        buckets[b].arc(px, py, rr, 0, Math.PI * 2);
      }
      buckets.forEach((path, i) => {
        ctx.fillStyle = `rgba(${INK},${alphas[i]})`;
        ctx.fill(path);
      });

      // Connection arcs.
      const p = [0, 0, 0];
      ctx.lineCap = "round";
      arcs = arcs.filter((a) => now - a.born < a.dur);
      for (const a of arcs) {
        const t = (now - a.born) / a.dur;
        const head = Math.min(1, t / 0.55);
        const tail = Math.max(0, (t - 0.45) / 0.55);
        const n = a.pts.length - 1;
        const i0 = Math.floor(tail * n);
        const i1 = Math.ceil(head * n);
        let drawing = false;
        ctx.beginPath();
        for (let k = i0; k <= i1; k++) {
          project(a.pts[k], p);
          const sx = cx + p[0] * R;
          const sy = cy - p[1] * R;
          const vis = p[2] > 0 || Math.hypot(p[0], p[1]) > 1.0;
          if (vis) {
            if (!drawing) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
            drawing = true;
          } else drawing = false;
        }
        ctx.strokeStyle = `rgba(${ACCENT},0.9)`;
        ctx.lineWidth = 1.6 * dpr;
        ctx.stroke();
        if (head < 1) {
          project(a.pts[i1], p);
          if (p[2] > 0 || Math.hypot(p[0], p[1]) > 1.0) {
            ctx.fillStyle = `rgb(${ACCENT})`;
            ctx.beginPath();
            ctx.arc(cx + p[0] * R, cy - p[1] * R, 2.6 * dpr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // City markers.
      cityVecs.forEach((v, i) => {
        project(v, p);
        if (p[2] <= 0.05) return;
        const sx = cx + p[0] * R;
        const sy = cy - p[1] * R;
        const a = Math.min(1, p[2] * 2);
        ctx.fillStyle = `rgba(${ACCENT},${a})`;
        ctx.beginPath();
        ctx.arc(sx, sy, (i === HUB ? 3.6 : 2.3) * dpr, 0, Math.PI * 2);
        ctx.fill();
        if (i === HUB) {
          const pulse = reduced ? 0.5 : (now % 2000) / 2000;
          ctx.strokeStyle = `rgba(${ACCENT},${(1 - pulse) * 0.6 * a})`;
          ctx.lineWidth = 1.2 * dpr;
          ctx.beginPath();
          ctx.arc(sx, sy, (5 + pulse * 14) * dpr, 0, Math.PI * 2);
          ctx.stroke();
          ctx.direction = "ltr";
          ctx.textAlign = "left";
          ctx.font = `500 ${10 * dpr}px ${mono}`;
          ctx.fillStyle = `rgba(${INK},${0.7 * a})`;
          ctx.textBaseline = "middle";
          ctx.fillText(`${CITIES[i].name} ${CITIES[i].lat.toFixed(2)}N`, sx + 12 * dpr, sy - 12 * dpr);
          ctx.strokeStyle = `rgba(${INK},${0.35 * a})`;
          ctx.lineWidth = dpr;
          ctx.beginPath();
          ctx.moveTo(sx + 4 * dpr, sy - 4 * dpr);
          ctx.lineTo(sx + 10 * dpr, sy - 10 * dpr);
          ctx.stroke();
        }
      });
    };

    const loop = (now: number) => {
      const dt = Math.min(64, now - prev);
      prev = now;
      if (!dragging) {
        rot += vel * dt;
        if (!reduced) vel += (SPIN - vel) * 0.02;
        tilt += (TILT - tilt) * 0.03;
      }
      if (!reduced && now - lastSpawn > 750 && arcs.length < 6) {
        spawnArc(now);
        lastSpawn = now;
      }
      draw(now);
      raf = visible ? requestAnimationFrame(loop) : 0;
    };

    const start = () => {
      if (raf || reduced) return;
      prev = performance.now();
      raf = requestAnimationFrame(loop);
    };

    // Build land dots from the mask.
    const img = new Image();
    img.src = "/globe/land.png";
    img.onload = () => {
      const off = document.createElement("canvas");
      off.width = img.width;
      off.height = img.height;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return;
      octx.drawImage(img, 0, 0);
      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const out: number[] = [];
      for (let i = 0; i < ROWS; i++) {
        const lat = -90 + (180 * (i + 0.5)) / ROWS;
        const n = Math.max(1, Math.round(ROWS * 2 * Math.cos((lat * Math.PI) / 180)));
        for (let j = 0; j < n; j++) {
          const lon = -180 + (360 * (j + 0.5)) / n;
          const px = Math.floor(((lon + 180) / 360) * (off.width - 1));
          const py = Math.floor(((90 - lat) / 180) * (off.height - 1));
          if (data[(py * off.width + px) * 4] > 127) out.push(...toVec(lat, lon));
        }
      }
      dots = new Float32Array(out);
      if (reduced) {
        // A still frame with a few arcs fully drawn.
        const now = performance.now();
        for (let k = 0; k < 5; k++) spawnArc(now);
        arcs.forEach((a) => (a.born = now - a.dur * 0.5));
        draw(now);
      }
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      rot += dx * 0.006;
      tilt = Math.max(-0.2, Math.min(0.9, tilt + dy * 0.004));
      vel = dx * 0.0004;
      if (reduced) draw(performance.now());
    };
    const onUp = () => {
      dragging = false;
      canvas.style.cursor = "grab";
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible) start();
    });
    io.observe(canvas);
    const onVis = () => {
      visible = !document.hidden;
      if (visible) start();
    };
    document.addEventListener("visibilitychange", onVis);

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    start();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, [intensity]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="کرهٔ زمین نقطه‌ای که شهرها را با خطوط آبی به هم وصل می‌کند"
      className={`aspect-square w-full touch-pan-y cursor-grab select-none ${className}`}
    />
  );
}
