import * as THREE from "three";

/*
  Canvas-drawn textures for the procedural watch: dials (finish, minute track, numerals,
  subdials, date), bezel inserts, Côtes de Genève, perlage, straps and forged carbon.
  Everything is generated at runtime, so the model needs no image downloads.
*/

const TAU = Math.PI * 2;

function canvas(size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  return c;
}

function toTexture(c, { repeat, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  return t;
}

export function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function shade(hex, amount) {
  // amount in [-1, 1]: negative darkens, positive lightens.
  const rgb = hexToRgb(hex).map((v) => Math.round(amount < 0 ? v * (1 + amount) : v + (255 - v) * amount));
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

function rgba(hex, a) {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
}

// Fonts from next/font, so painted numerals match the site's typography.
function fontFamily(varName, fallback) {
  if (typeof document === "undefined") return fallback;
  const v = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return v ? `${v}, ${fallback}` : fallback;
}

// Distance from the centre to a closed outline along angle `a` (outline in watch units).
function rayDistance(points, a, fallback) {
  if (!points) return fallback;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  let best = Infinity;
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const q = points[(i + 1) % points.length];
    const ex = q.x - p.x;
    const ey = q.y - p.y;
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = (p.x * ey - p.y * ex) / den;
    const u = (p.x * dy - p.y * dx) / den;
    if (t > 0 && u >= 0 && u <= 1) best = Math.min(best, t);
  }
  return Number.isFinite(best) ? best : fallback;
}

function clipOutline(ctx, outline, radius, k, S) {
  ctx.beginPath();
  if (outline) {
    outline.forEach((p, i) => (i ? ctx.lineTo(S / 2 + p.x * k, S / 2 - p.y * k) : ctx.moveTo(S / 2 + p.x * k, S / 2 - p.y * k)));
    ctx.closePath();
  } else {
    ctx.arc(S / 2, S / 2, radius * k, 0, TAU);
  }
}

function noise(ctx, S, amount, alpha) {
  for (let i = 0; i < amount; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    ctx.fillRect(Math.random() * S, Math.random() * S, 1.5, 1.5);
  }
}

function paintFinish(ctx, S, k, rd, a) {
  const cx = S / 2;
  const base = a.dial;
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, S, S);
  switch (a.dialFinish) {
    case "sunburst": {
      const g = ctx.createConicGradient(-Math.PI / 4, cx, cx);
      const L = shade(base, 0.22);
      const D = shade(base, -0.28);
      [
        [0, L],
        [0.12, base],
        [0.25, D],
        [0.37, base],
        [0.5, L],
        [0.62, base],
        [0.75, D],
        [0.87, base],
        [1, L],
      ].forEach(([o, c]) => g.addColorStop(o, c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
      ctx.lineWidth = 1;
      for (let i = 0; i < 900; i++) {
        const t = (i / 900) * TAU;
        ctx.strokeStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.035)" : "rgba(0,0,0,0.05)";
        ctx.beginPath();
        ctx.moveTo(cx, cx);
        ctx.lineTo(cx + Math.cos(t) * S, cx + Math.sin(t) * S);
        ctx.stroke();
      }
      break;
    }
    case "guilloche": {
      ctx.lineWidth = 1.2;
      for (let r = rd * 0.05; r < rd * 1.45; r += rd * 0.011) {
        ctx.strokeStyle = (Math.round(r / (rd * 0.011)) % 2 ? rgba("#ffffff", 0.07) : rgba("#000000", 0.12));
        ctx.beginPath();
        for (let i = 0; i <= 360; i++) {
          const t = (i / 360) * TAU;
          const rr = r * (1 + 0.018 * Math.sin(t * 48));
          const x = cx + Math.cos(t) * rr * k;
          const y = cx + Math.sin(t) * rr * k;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }
    case "tapisserie": {
      const pitch = rd * 0.062 * k;
      const gap = pitch * 0.16;
      for (let y = 0; y < S; y += pitch) {
        for (let x = 0; x < S; x += pitch) {
          const g = ctx.createLinearGradient(x, y, x + pitch, y + pitch);
          g.addColorStop(0, shade(base, 0.16));
          g.addColorStop(1, shade(base, -0.22));
          ctx.fillStyle = g;
          ctx.fillRect(x + gap / 2, y + gap / 2, pitch - gap, pitch - gap);
          ctx.fillStyle = shade(base, -0.05);
          ctx.fillRect(x + gap * 1.4, y + gap * 1.4, pitch - gap * 2.8, pitch - gap * 2.8);
        }
      }
      break;
    }
    case "lacquer":
    case "enamel": {
      const g = ctx.createRadialGradient(cx * 0.8, cx * 0.7, 0, cx, cx, S * 0.62);
      g.addColorStop(0, shade(base, a.dialFinish === "enamel" ? 0.1 : 0.14));
      g.addColorStop(1, shade(base, -0.08));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
      noise(ctx, S, 3000, 0.02);
      break;
    }
    case "openworked":
      ctx.clearRect(0, 0, S, S);
      break;
    default: {
      const g = ctx.createRadialGradient(cx, cx, 0, cx, cx, S * 0.6);
      g.addColorStop(0, shade(base, 0.05));
      g.addColorStop(1, shade(base, -0.1));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
      noise(ctx, S, 9000, 0.03);
    }
  }
}

const ROMAN = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

export function subdialLayout(appearance, rd) {
  if (appearance.subdials === 3) return [
    { at: 3, x: rd * 0.47, y: 0 },
    { at: 6, x: 0, y: -rd * 0.47 },
    { at: 9, x: -rd * 0.47, y: 0 },
  ].map((s) => ({ ...s, r: rd * 0.235 }));
  if (appearance.subdials === 2) return [
    { at: 3, x: rd * 0.46, y: 0 },
    { at: 9, x: -rd * 0.46, y: 0 },
  ].map((s) => ({ ...s, r: rd * 0.25 }));
  return [];
}

export function dateLayout(appearance, rd, outline) {
  if (!appearance.date) return null;
  const subs = subdialLayout(appearance, rd);
  const angle = subs.some((s) => s.at === 3) ? -Math.PI / 4 : 0;
  const dist = rayDistance(outline, angle, rd) * (subs.length ? 0.66 : 0.7);
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, w: rd * 0.17, h: rd * 0.125, angle };
}

/*
  The dial: finish, chapter ring, numerals, subdials, date window and caption.
  `outline` is the dial outline in watch units (null = round of radius rd); the texture spans
  a square of half-size `half`.
*/
export function drawDial(ctx, S, { appearance: a, rd, half, outline, caption, date }) {
  const k = S / (2 * half);
  const cx = S / 2;
  const print = luminance(a.dial) > 0.35 ? "#17181a" : "#ece8de";
  const printSoft = luminance(a.dial) > 0.35 ? "rgba(23,24,26,0.62)" : "rgba(236,232,222,0.6)";
  const serifFont = fontFamily("--font-bodoni", "Didot, 'Times New Roman', serif");
  const sansFont = fontFamily("--font-hanken", "'Helvetica Neue', Arial, sans-serif");

  ctx.clearRect(0, 0, S, S);
  ctx.save();
  clipOutline(ctx, outline, rd, k, S);
  ctx.clip();
  paintFinish(ctx, S, k, rd, a);

  if (a.dialFinish === "openworked") {
    // Skeleton: keep only a chapter ring and a few bridges' worth of dial.
    ctx.fillStyle = shade(a.dial, -0.1);
    ctx.beginPath();
    for (let i = 0; i <= 180; i++) {
      const t = (i / 180) * TAU;
      const d = rayDistance(outline, t, rd);
      const x = cx + Math.cos(t) * d * k;
      const y = cx - Math.sin(t) * d * k;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    for (let i = 180; i >= 0; i--) {
      const t = (i / 180) * TAU;
      const d = rayDistance(outline, t, rd) * 0.8;
      ctx.lineTo(cx + Math.cos(t) * d * k, cx - Math.sin(t) * d * k);
    }
    ctx.fill("evenodd");
  }

  // Minute track.
  for (let i = 0; i < 60; i++) {
    const t = Math.PI / 2 - (i / 60) * TAU;
    const d = rayDistance(outline, t, rd);
    const major = i % 5 === 0;
    const r0 = d * (major ? 0.905 : 0.935);
    const r1 = d * 0.975;
    ctx.strokeStyle = major ? print : printSoft;
    ctx.lineWidth = (major ? 0.012 : 0.006) * rd * k;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(t) * r0 * k, cx - Math.sin(t) * r0 * k);
    ctx.lineTo(cx + Math.cos(t) * r1 * k, cx - Math.sin(t) * r1 * k);
    ctx.stroke();
  }

  const subs = subdialLayout(a, rd);
  const covered = new Set(subs.map((s) => s.at));
  const dateWin = dateLayout(a, rd, outline);
  if (dateWin && dateWin.angle === 0) covered.add(3);

  // Painted numerals.
  if (a.indices === "roman" || a.indices === "arabic") {
    ctx.fillStyle = print;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let h = 0; h < 12; h++) {
      const hour = h === 0 ? 12 : h;
      if (covered.has(hour)) continue;
      if (a.indices === "arabic" && a.subdials && hour % 3 !== 0 && hour !== 12) continue;
      const t = Math.PI / 2 - (h / 12) * TAU;
      const d = rayDistance(outline, t, rd);
      const rr = d * (a.indices === "roman" ? 0.76 : 0.78);
      const x = cx + Math.cos(t) * rr * k;
      const y = cx - Math.sin(t) * rr * k;
      ctx.save();
      ctx.translate(x, y);
      if (a.indices === "roman") {
        ctx.rotate(-t + Math.PI / 2);
        ctx.font = `500 ${0.15 * rd * k}px ${serifFont}`;
        ctx.scale(0.78, 1.25);
        ctx.fillText(ROMAN[h], 0, 0);
      } else {
        ctx.font = `600 ${0.17 * rd * k}px ${sansFont}`;
        ctx.fillText(String(hour), 0, 0);
      }
      ctx.restore();
    }
  }

  // Subdials: snailed recesses with their own tracks.
  for (const s of subs) {
    const sx = cx + s.x * k;
    const sy = cx - s.y * k;
    const sr = s.r * k;
    const tone = luminance(a.dial) > 0.35 ? shade(a.dial, -0.12) : shade(a.dial, -0.35);
    ctx.fillStyle = tone;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1;
    for (let r = sr * 0.15; r < sr; r += sr * 0.045) {
      ctx.strokeStyle = "rgba(255,255,255,0.05)";
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, TAU);
      ctx.stroke();
    }
    ctx.strokeStyle = printSoft;
    ctx.lineWidth = 0.012 * rd * k;
    ctx.beginPath();
    ctx.arc(sx, sy, sr * 0.98, 0, TAU);
    ctx.stroke();
    for (let i = 0; i < 30; i++) {
      const t = (i / 30) * TAU;
      const major = i % 5 === 0;
      ctx.strokeStyle = major ? print : printSoft;
      ctx.lineWidth = (major ? 0.01 : 0.005) * rd * k;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(t) * sr * (major ? 0.72 : 0.8), sy + Math.sin(t) * sr * (major ? 0.72 : 0.8));
      ctx.lineTo(sx + Math.cos(t) * sr * 0.92, sy + Math.sin(t) * sr * 0.92);
      ctx.stroke();
    }
  }

  // Date window.
  if (dateWin) {
    const w = dateWin.w * k;
    const h = dateWin.h * k;
    const x = cx + dateWin.x * k;
    const y = cx - dateWin.y * k;
    ctx.fillStyle = "#f4f1ea";
    ctx.fillRect(x - w / 2, y - h / 2, w, h);
    ctx.strokeStyle = shade(a.handColor, -0.1);
    ctx.lineWidth = 0.012 * rd * k;
    ctx.strokeRect(x - w / 2, y - h / 2, w, h);
    ctx.fillStyle = "#121212";
    ctx.font = `600 ${h * 0.78}px ${sansFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(String(date ?? 21), x, y + h * 0.04);
  }

  // Caption under the centre (or above it when a subdial sits at six).
  if (caption && a.dialFinish !== "openworked") {
    ctx.fillStyle = printSoft;
    ctx.font = `600 ${0.052 * rd * k}px ${sansFont}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const yy = covered.has(6) ? cx - rd * 0.27 * k : cx + rd * 0.36 * k;
    if ("letterSpacing" in ctx) ctx.letterSpacing = `${0.02 * rd * k}px`;
    ctx.fillText(caption.toUpperCase(), cx, yy);
  }
  ctx.restore();
}

export function makeDialTexture(opts) {
  const S = opts.size ?? 1024;
  const c = canvas(S);
  const ctx = c.getContext("2d");
  drawDial(ctx, S, opts);
  const texture = toTexture(c);
  // The dial numerals are set in Bodoni, which the interface itself no longer uses, so ask
  // for it explicitly; then repaint once web fonts are ready so numerals use the real typefaces.
  if (typeof document !== "undefined" && document.fonts?.load) {
    const bodoni = getComputedStyle(document.documentElement).getPropertyValue("--font-bodoni").trim();
    if (bodoni) {
      document.fonts
        .load(`500 32px ${bodoni}`)
        .then(() => {
          drawDial(ctx, S, opts);
          texture.needsUpdate = true;
        })
        .catch(() => {});
    }
  }
  if (typeof document !== "undefined" && document.fonts?.status !== "loaded") {
    document.fonts.ready.then(() => {
      drawDial(ctx, S, opts);
      texture.needsUpdate = true;
    });
  }
  return texture;
}

/*
  Bezel inserts: diver (60-minute), GMT (24-hour, two colours) and tachymeter.
  Painted on an annulus between r0 and r1 (watch units).
*/
export function makeInsertTexture({ appearance: a, r0, r1, size = 1024 }) {
  const S = size;
  const c = canvas(S);
  const ctx = c.getContext("2d");
  const k = S / (2 * r1);
  const cx = S / 2;
  const c1 = a.bezelColor;
  const c2 = a.bezel === "gmt" ? a.bezelColor2 || shade(c1, -0.4) : c1;
  const printFor = (hex) => (luminance(hex.startsWith("#") ? hex : "#202020") > 0.35 ? "#151515" : "#ece6d6");
  const sansFont = fontFamily("--font-hanken", "'Helvetica Neue', Arial, sans-serif");

  const ring = (start, end, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cx, r1 * k, start, end);
    ctx.arc(cx, cx, r0 * k, end, start, true);
    ctx.closePath();
    ctx.fill();
  };

  if (a.bezel === "gmt") {
    ring(Math.PI, TAU, c1); // upper half
    ring(0, Math.PI, c2); // lower half
  } else {
    ring(0, TAU, c1);
  }
  // Ceramic sheen.
  const g = ctx.createConicGradient(-Math.PI / 3, cx, cx);
  g.addColorStop(0, "rgba(255,255,255,0.04)");
  g.addColorStop(0.25, "rgba(255,255,255,0)");
  g.addColorStop(0.5, "rgba(255,255,255,0.03)");
  g.addColorStop(0.75, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(255,255,255,0.04)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cx, r1 * k, 0, TAU);
  ctx.arc(cx, cx, r0 * k, TAU, 0, true);
  ctx.fill();

  const mid = (r0 + r1) / 2;
  const width = r1 - r0;
  const place = (t, draw) => {
    ctx.save();
    ctx.translate(cx + Math.cos(t) * mid * k, cx - Math.sin(t) * mid * k);
    ctx.rotate(-t + Math.PI / 2);
    draw();
    ctx.restore();
  };
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const triangle = (color) => {
    place(Math.PI / 2, () => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, width * 0.34 * k);
      ctx.lineTo(-width * 0.32 * k, -width * 0.3 * k);
      ctx.lineTo(width * 0.32 * k, -width * 0.3 * k);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#dfe9dc";
      ctx.beginPath();
      ctx.arc(0, -width * 0.04 * k, width * 0.1 * k, 0, TAU);
      ctx.fill();
    });
  };

  if (a.bezel === "diver") {
    const p = printFor(c1);
    for (let m = 1; m < 60; m++) {
      const t = Math.PI / 2 - (m / 60) * TAU;
      if (m % 10 === 0) {
        place(t, () => {
          ctx.fillStyle = p;
          ctx.font = `600 ${width * 0.52 * k}px ${sansFont}`;
          ctx.fillText(String(m), 0, 0);
        });
      } else if (m % 5 === 0) {
        place(t, () => {
          ctx.fillStyle = p;
          ctx.fillRect(-width * 0.05 * k, -width * 0.22 * k, width * 0.1 * k, width * 0.44 * k);
        });
      } else if (m < 15) {
        place(t, () => {
          ctx.fillStyle = p;
          ctx.fillRect(-width * 0.025 * k, 0, width * 0.05 * k, width * 0.3 * k);
        });
      }
    }
    triangle(p);
  } else if (a.bezel === "gmt") {
    for (let h = 1; h < 24; h++) {
      const t = Math.PI / 2 - (h / 24) * TAU;
      const color = printFor(t > 0 || t < -Math.PI ? c1 : c2);
      place(t, () => {
        ctx.fillStyle = color;
        if (h % 2 === 0) {
          ctx.font = `600 ${width * 0.5 * k}px ${sansFont}`;
          ctx.fillText(String(h), 0, 0);
        } else {
          ctx.fillRect(-width * 0.06 * k, -width * 0.06 * k, width * 0.12 * k, width * 0.12 * k);
        }
      });
    }
    triangle(printFor(c1));
  } else if (a.bezel === "tachymeter") {
    const p = printFor(c1);
    const values = [500, 400, 300, 250, 200, 170, 150, 130, 120, 110, 100, 90, 85, 80, 75, 70, 65, 60];
    for (const v of values) {
      const seconds = 3600 / v;
      const t = Math.PI / 2 - (seconds / 60) * TAU;
      place(t, () => {
        ctx.fillStyle = p;
        ctx.font = `600 ${width * 0.34 * k}px ${sansFont}`;
        ctx.fillText(String(v), 0, width * 0.1 * k);
        ctx.fillRect(-width * 0.015 * k, -width * 0.42 * k, width * 0.03 * k, width * 0.18 * k);
      });
    }
    place(Math.PI / 2 - (10 / 60) * TAU * 0.5, () => {
      ctx.fillStyle = p;
      ctx.font = `600 ${width * 0.24 * k}px ${sansFont}`;
      ctx.fillText("TACHYMETRE", 0, 0);
    });
  }
  return toTexture(c);
}

// Côtes de Genève: soft parallel bands, used on bridges and rotors.
export function makeStripesTexture(base = "#c9cbc8", size = 512) {
  const c = canvas(size);
  const ctx = c.getContext("2d");
  const band = size / 8;
  for (let i = 0; i < 8; i++) {
    const g = ctx.createLinearGradient(0, i * band, 0, (i + 1) * band);
    g.addColorStop(0, shade(base, 0.18));
    g.addColorStop(0.55, shade(base, -0.06));
    g.addColorStop(1, shade(base, -0.2));
    ctx.fillStyle = g;
    ctx.fillRect(0, i * band, size, band);
  }
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 1400; i++) {
    ctx.fillStyle = i % 2 ? "#fff" : "#000";
    ctx.fillRect(Math.random() * size, Math.random() * size, Math.random() * 40, 1);
  }
  const t = toTexture(c, { repeat: [3, 3] });
  t.rotation = Math.PI / 5;
  return t;
}

// Perlage: overlapping circular grains on the main plate.
export function makePerlageTexture(base = "#bdbfbb", size = 512) {
  const c = canvas(size);
  const ctx = c.getContext("2d");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, size, size);
  const step = size / 10;
  for (let y = -step; y < size + step; y += step * 0.72) {
    for (let x = -step; x < size + step; x += step * 0.72) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, step * 0.62);
      g.addColorStop(0, shade(base, 0.2));
      g.addColorStop(0.65, shade(base, -0.05));
      g.addColorStop(1, shade(base, -0.18));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, step * 0.62, 0, TAU);
      ctx.fill();
    }
  }
  return toTexture(c, { repeat: [2, 2] });
}

// Straps: u runs across the width, v along the length.
export function makeStrapTexture(kind, color, size = 512) {
  const c = canvas(size);
  const ctx = c.getContext("2d");
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  if (kind === "leather") {
    for (let i = 0; i < 14000; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.12)";
      const s = 1 + Math.random() * 3;
      ctx.fillRect(Math.random() * size, Math.random() * size, s, s * 0.7);
    }
    const stitch = luminance(color) > 0.3 ? shade(color, -0.45) : "#d8ccb4";
    ctx.fillStyle = stitch;
    for (let y = 0; y < size; y += 22) {
      ctx.fillRect(size * 0.07, y, 5, 12);
      ctx.fillRect(size * 0.93 - 5, y, 5, 12);
    }
  } else if (kind === "rubber") {
    for (let y = 0; y < size; y += 32) {
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(size * 0.18, y, size * 0.64, 6);
      ctx.fillStyle = "rgba(255,255,255,0.04)";
      ctx.fillRect(size * 0.18, y + 6, size * 0.64, 2);
    }
  } else if (kind === "fabric") {
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = y % 8 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.18)";
      ctx.fillRect(0, y, size, 2);
    }
    for (let x = 0; x < size; x += 6) {
      ctx.fillStyle = "rgba(0,0,0,0.08)";
      ctx.fillRect(x, 0, 2, size);
    }
    ctx.fillStyle = shade(color, 0.25);
    ctx.fillRect(size * 0.44, 0, size * 0.12, size);
  }
  return toTexture(c, { repeat: [1, 6] });
}

// Forged carbon: marbled flakes.
export function makeCarbonTexture(size = 512) {
  const c = canvas(size);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#151617";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(${90 + Math.random() * 60},${90 + Math.random() * 60},${95 + Math.random() * 60},${0.05 + Math.random() * 0.12})`;
    ctx.save();
    ctx.translate(Math.random() * size, Math.random() * size);
    ctx.rotate(Math.random() * TAU);
    ctx.fillRect(0, 0, 6 + Math.random() * 40, 2 + Math.random() * 8);
    ctx.restore();
  }
  return toTexture(c, { repeat: [2, 2] });
}
