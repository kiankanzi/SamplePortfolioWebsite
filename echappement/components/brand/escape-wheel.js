/*
  The Échappement mark: a Swiss lever escape wheel, fifteen club teeth around a five-spoke
  wheel. Geometry is computed once at module load and rendered as a single path.
*/
const TEETH = 15;
const R_OUT = 11.4;
const R_RIM = 9.2;
const R_IN = 7.6;
const R_HUB = 2.1;

function point(r, a) {
  return `${(12 + r * Math.cos(a)).toFixed(3)} ${(12 + r * Math.sin(a)).toFixed(3)}`;
}

function buildPath() {
  const step = (Math.PI * 2) / TEETH;
  let d = "";
  // Rim with angled teeth (outer outline, clockwise).
  for (let i = 0; i < TEETH; i++) {
    const a = i * step - Math.PI / 2;
    d += `${i === 0 ? "M" : "L"}${point(R_RIM, a)}`;
    d += `L${point(R_OUT, a + step * 0.42)}`;
    d += `L${point(R_OUT - 0.9, a + step * 0.62)}`;
    d += `L${point(R_RIM, a + step * 0.5)}`;
  }
  d += "Z";
  // Inner opening, split into five windows by spokes (counter-clockwise for even-odd).
  const spokes = 5;
  const sStep = (Math.PI * 2) / spokes;
  const half = 0.16;
  for (let s = 0; s < spokes; s++) {
    const a0 = s * sStep - Math.PI / 2 + half;
    const a1 = (s + 1) * sStep - Math.PI / 2 - half;
    const hub0 = s * sStep - Math.PI / 2 + half * 3.2;
    const hub1 = (s + 1) * sStep - Math.PI / 2 - half * 3.2;
    d += `M${point(R_IN, a0)}`;
    const arcs = 6;
    for (let k = 1; k <= arcs; k++) d += `L${point(R_IN, a0 + ((a1 - a0) * k) / arcs)}`;
    d += `L${point(R_HUB + 1.1, hub1)}L${point(R_HUB + 1.1, hub0)}Z`;
  }
  return d;
}

export const ESCAPE_WHEEL_PATH = buildPath();

export function EscapeWheel({ className, title }) {
  return (
    <svg viewBox="0 0 24 24" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d={ESCAPE_WHEEL_PATH} fill="currentColor" fillRule="evenodd" />
      <circle cx="12" cy="12" r={R_HUB * 0.55} fill="currentColor" />
    </svg>
  );
}

// `text` sets the size and tracking of the name, so narrow places (phone header, sidebar) can tighten it.
export function Wordmark({ className = "", text = "text-[1.02rem] tracking-[0.3em]" }) {
  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <EscapeWheel className="size-[1.35rem] shrink-0 text-gold" />
      <span className={`whitespace-nowrap font-display uppercase leading-none [font-variation-settings:'opsz'_24] ${text}`}>Échappement</span>
    </span>
  );
}
