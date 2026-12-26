import { forwardRef } from "react";

/*
  Shared parts for the instruments on the Complications page: a case ring, a lacquered dial and
  crisp SVG scales. Units are 1/200 of the dial's radius; 12 o'clock is up, angles run clockwise.
*/
const f = (n) => Number(n.toFixed(2));
export const at = (deg, r) => [f(Math.sin((deg * Math.PI) / 180) * r), f(-Math.cos((deg * Math.PI) / 180) * r)];

// The metal ring is two conic gradients: a brushed flank and a polished edge.
export function Instrument({ label, children, className = "" }) {
  return (
    <div className={`instrument relative aspect-square w-full ${className}`}>
      <div aria-hidden className="absolute inset-0 rounded-full [background:conic-gradient(from_210deg,#a3a19d,#f1f0ec_12%,#b1afab_24%,#83817d_38%,#dddbd6_52%,#97958f_64%,#f6f5f1_78%,#8f8d88_90%,#a3a19d)]" />
      <div aria-hidden className="absolute inset-[1.1%] rounded-full [background:conic-gradient(from_30deg,#7d7b77,#c9c7c2_14%,#8b8985_30%,#e3e1dc_46%,#75736f_60%,#bdbbb6_76%,#7d7b77)]" />
      <svg viewBox="-200 -200 400 400" role="img" aria-label={label} className="absolute inset-[3.2%] h-[93.6%] w-[93.6%] overflow-visible">
        <defs>
          <radialGradient id="lacquer" cx="38%" cy="28%" r="85%">
            <stop offset="0" stopColor="#23252a" />
            <stop offset=".55" stopColor="#121316" />
            <stop offset="1" stopColor="#08080a" />
          </radialGradient>
          <linearGradient id="steel" x1="0" x2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset=".5" stopColor="#d9d5ca" />
            <stop offset=".501" stopColor="#8d8a82" />
            <stop offset="1" stopColor="#b9b5aa" />
          </linearGradient>
          <linearGradient id="brass" x1="0" x2="1">
            <stop offset="0" stopColor="#f0d9a8" />
            <stop offset=".5" stopColor="#c9a869" />
            <stop offset=".501" stopColor="#7d6337" />
            <stop offset="1" stopColor="#a98a53" />
          </linearGradient>
        </defs>
        <circle r="200" fill="url(#lacquer)" />
        {children}
      </svg>
      {/* Crystal: one soft reflection across the top left. */}
      <div aria-hidden className="pointer-events-none absolute inset-[3.2%] rounded-full [background:linear-gradient(128deg,rgb(255_255_255/.09),rgb(255_255_255/.02)_34%,transparent_35%)]" />
    </div>
  );
}

// A ring of marks. `strong(i)` picks the longer, brighter ones.
export function Ticks({ count, r, len = 6, strong, strongLen = 12, width = 0.8, from = 0, to = 360, color = "#ede9df" }) {
  let thin = "";
  let bold = "";
  const n = to - from === 360 ? count : count + 1;
  for (let i = 0; i < n; i++) {
    const a = from + ((to - from) * i) / count;
    const big = strong?.(i);
    const [x1, y1] = at(a, r);
    const [x2, y2] = at(a, r - (big ? strongLen : len));
    if (big) bold += `M${x1} ${y1}L${x2} ${y2}`;
    else thin += `M${x1} ${y1}L${x2} ${y2}`;
  }
  return (
    <>
      <path d={thin} stroke={color} strokeOpacity=".55" strokeWidth={width} />
      <path d={bold} stroke={color} strokeWidth={width * 2} />
    </>
  );
}

export function Numerals({ items, r, size = 14, serif = false, radial = false, color = "#ede9df", opacity = 1 }) {
  return (
    <g fill={color} opacity={opacity} fontSize={size} textAnchor="middle" className={serif ? "[font-family:var(--font-bodoni),serif]" : "font-sans"} style={{ fontVariantNumeric: "lining-nums tabular-nums" }}>
      {items.map(([label, deg]) => {
        const [x, y] = at(deg, r);
        const turn = deg > 90 && deg < 270 ? deg + 180 : deg;
        return (
          <text key={`${label}-${deg}`} x={x} y={y} dy=".35em" transform={radial ? `rotate(${f(turn)} ${x} ${y})` : undefined}>
            {label}
          </text>
        );
      })}
    </g>
  );
}

// A sunk register: hairline ring on a slightly darker floor.
export function Register({ x = 0, y = 0, r, children }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#0b0b0d" stroke="#ede9df" strokeOpacity=".22" strokeWidth=".8" />
      <circle r={r - 1.6} fill="none" stroke="#000" strokeOpacity=".6" strokeWidth="1.6" />
      {children}
    </g>
  );
}

/*
  Hands turn with a CSS transform on the <g>, so both transitions and per-frame writes stay on
  the compositor. Shapes: "dauphine" (hours, minutes), "needle" (seconds), "pointer" (registers).
*/
export const Hand = forwardRef(function Hand({ shape = "dauphine", length, width = 9, tail = 0, fill = "url(#steel)", angle = 0, className = "", style, children }, ref) {
  const w = width / 2;
  const d =
    shape === "dauphine"
      ? `M0 ${-length}L${w} ${-length * 0.16}L0 ${tail}L${-w} ${-length * 0.16}Z`
      : shape === "needle"
        ? `M-.55 ${-length}h1.1L${w} ${tail}h${-width}Z`
        : `M0 ${-length}L${w} ${-length * 0.45}L${w * 0.45} ${tail}h${-w * 0.9}L${-w} ${-length * 0.45}Z`;
  return (
    <g ref={ref} className={className} style={{ transform: `rotate(${angle}deg)`, ...style }}>
      <path d={d} fill={fill} />
      {children}
    </g>
  );
});

export function Hub({ r = 6, fill = "#d9d5ca" }) {
  return (
    <>
      <circle r={r} fill={fill} />
      <circle r={r * 0.38} fill="#101010" />
    </>
  );
}
