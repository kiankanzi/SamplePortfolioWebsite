import type { CSSProperties, SVGProps } from "react";

/*
  Christmas decorations. Pictures only, hidden from screen readers and never in the way of
  a click. They are always in the HTML; globals.css shows them while html.festive is set
  (1 December to 6 January, see lib/ready.ts), so nothing here needs script.
*/
function Decor({ className = "", ...props }: SVGProps<SVGSVGElement>) {
  return <svg aria-hidden="true" focusable="false" className={`festive-decor ${className}`} {...props} />;
}

const RED = "#ef5b4c";
const RED_DARK = "#c93f35";
const GOLD = "#ffcb70";
const GREEN = "#279c65";
const GREEN_DARK = "#187349";
const SNOW = "#f6f9ff";
const SNOW_SHADE = "#cfdaf0";

/* Santa hat, worn by the header logo. */
export function SantaHat({ className }: { className?: string }) {
  return (
    <Decor viewBox="0 0 40 32" className={className}>
      <path d="M5 25C7 12 14 3 23 3c7 0 11 5 13 13-4-3-6-4-8-3 2 4 3 8 3 12Z" fill={RED} />
      <path d="M23 3c7 0 11 5 13 13-4-3-6-4-8-3 2 4 3 8 3 12h-5C26 16 25 9 19 4Z" fill={RED_DARK} />
      <rect x="1.5" y="22.5" width="33" height="8" rx="4" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="0.8" />
      <circle cx="36" cy="17" r="3.6" fill={SNOW} stroke={SNOW_SHADE} strokeWidth="0.8" />
    </Decor>
  );
}

/* Two holly leaves and berries, beside the small section labels. */
export function Holly({ className }: { className?: string }) {
  return (
    <Decor viewBox="0 0 36 22" className={className}>
      <path d="M18 14C15 15 14 18 11 17 9 20 7 17 5 18 5 15 2 15 1 12 4 11 4 8 7 8 8 5 11 7 13 6 14 9 17 10 18 14Z" fill={GREEN} />
      <path d="M18 14C21 15 22 18 25 17 27 20 29 17 31 18 31 15 34 15 35 12 32 11 32 8 29 8 28 5 25 7 23 6 22 9 19 10 18 14Z" fill={GREEN_DARK} />
      <path d="M3 12.5 17 14M33 12.5 19 14" stroke="#7fd3a8" strokeWidth="0.7" fill="none" />
      <circle cx="15.5" cy="14.5" r="3" fill={RED} />
      <circle cx="20.5" cy="14.5" r="3" fill={RED_DARK} />
      <circle cx="18" cy="10.5" r="3" fill={RED} />
    </Decor>
  );
}

/* A bauble on its thread; hangs from the top edge of a card. */
export function Bauble({ tone = "red", drop = 30, className }: { tone?: "red" | "gold" | "green" | "blue"; drop?: number; className?: string }) {
  const [light, dark] = { red: [RED, RED_DARK], gold: [GOLD, "#dba03f"], green: ["#32b076", GREEN_DARK], blue: ["#5b8ff0", "#0a55c8"] }[tone];
  return (
    <Decor viewBox={`0 0 28 ${drop + 32}`} width="28" height={drop + 32} className={className}>
      <path d={`M14 0V${drop}`} stroke="var(--color-muted)" strokeWidth="1" />
      <rect x="11" y={drop - 1} width="6" height="5" rx="1.2" fill="#dba03f" />
      <circle cx="14" cy={drop + 15} r="12" fill={light} />
      <path d={`M14 ${drop + 3}a12 12 0 0 1 0 24c5-6 5-18 0-24Z`} fill={dark} />
      <path d={`M2.6 ${drop + 12}q11.4 5 22.8 0M2.6 ${drop + 18}q11.4 5 22.8 0`} stroke={SNOW} strokeWidth="1.6" fill="none" />
      <circle cx="9.5" cy={drop + 8.5} r="2" fill="#fff" opacity="0.7" />
    </Decor>
  );
}

/* Two crossed candy canes tied with a bow. */
export function CandyCanes({ className }: { className?: string }) {
  const cane = "M20 60V20a9 9 0 0 1 18 0v4";
  const one = (
    <>
      <path d={cane} stroke={SNOW_SHADE} strokeWidth="8" />
      <path d={cane} stroke={SNOW} strokeWidth="6.8" />
      <path d={cane} stroke={RED} strokeWidth="6.8" strokeDasharray="5 5.5" strokeLinecap="butt" />
    </>
  );
  return (
    <Decor viewBox="0 0 72 66" className={className}>
      <g fill="none" strokeLinecap="round">
        <g transform="rotate(24 20 60) translate(2 0)">{one}</g>
        <g transform="translate(72 0) scale(-1 1) rotate(24 20 60) translate(2 0)">{one}</g>
      </g>
      <path d="M36 42C28 34 21 36 22 42s8 6 14 0ZM36 42c8-8 15-6 14 0s-8 6-14 0Z" fill={GREEN} />
      <path d="m35 43-6 11 5-1 2-8 2 8 5 1-6-11Z" fill={GREEN_DARK} />
      <circle cx="36" cy="42" r="3.4" fill="#32b076" />
    </Decor>
  );
}

/* A snowman beside three wrapped presents. */
export function SnowmanAndGifts({ className }: { className?: string }) {
  return (
    <Decor viewBox="0 0 132 64" className={className}>
      <g stroke={SNOW_SHADE} strokeWidth="1" fill={SNOW}>
        <circle cx="26" cy="49" r="15" />
        <circle cx="26" cy="26" r="11" />
      </g>
      <path d="M12 41 3 33M4.5 38 3 33l5-.5M40 41l9-9M44.5 32l4.5 0v5" stroke="#8a5d3c" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <path d="M16 34q10 5 20 0l1 5q-11 5-22 0Z" fill={RED} />
      <path d="m31 38 5 0 1 11-5 1Z" fill={RED_DARK} />
      <path d="M17 15h18v3H17ZM20 3h12v12H20Z" fill="#1b1f29" stroke="#5e6474" strokeWidth="0.6" />
      <path d="M20 11h12v3H20Z" fill={RED} />
      <g fill="#1b1f29">
        <circle cx="22" cy="24" r="1.4" />
        <circle cx="30" cy="24" r="1.4" />
        <circle cx="26" cy="47" r="1.4" />
        <circle cx="26" cy="53" r="1.4" />
      </g>
      <path d="m26 26.5 9 2-9 1.500Z" fill="#f08a3c" />

      <rect x="58" y="36" width="28" height="28" rx="2" fill={RED} />
      <path d="M69 36h6v28h-6Z" fill={GOLD} />
      <path d="M72 36c-9-9-14-3-9 0ZM72 36c9-9 14-3 9 0Z" fill="none" stroke={GOLD} strokeWidth="2.4" />
      <rect x="90" y="24" width="24" height="40" rx="2" fill={GREEN} />
      <path d="M99.5 24h5v40h-5ZM90 40h24v5H90Z" fill={SNOW} />
      <path d="M102 24c-8-8-13-3-8 0ZM102 24c8-8 13-3 8 0Z" fill="none" stroke={SNOW} strokeWidth="2.2" />
      <rect x="108" y="46" width="22" height="18" rx="2" fill="#0a55c8" />
      <path d="M117 46h4v18h-4Z" fill={GOLD} />
      <path d="M119 46c-7-7-11-2-7 0ZM119 46c7-7 11-2 7 0Z" fill="none" stroke={GOLD} strokeWidth="2" />
    </Decor>
  );
}

/* Snow lying along the top edge of a card. The card's box must be the nearest positioned parent. */
export function SnowCap({ style }: { style?: CSSProperties }) {
  return <span aria-hidden="true" className="festive-decor festive-cap" style={style} />;
}
