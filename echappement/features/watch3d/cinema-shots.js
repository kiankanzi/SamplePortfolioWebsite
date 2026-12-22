/*
  The shot list for the homepage film. One watch, one camera, one continuous take: the page's
  scroll position picks a moment between 0 and 1 and `shotAt` returns the framing there.

    at      the stretch of scroll where the shot holds still (text is on screen)
    turn    watch rotation [x, y, z]
    dist    camera distance
    look    what the camera aims at, in watch units from the centre of the dial
    frame   where the watch sits on screen, as a share of the width and height from the centre
    open    0 assembled … 1 every component apart
    light   exposure, 1 = studio, 0 = dark
    room    how far the studio is turned around the watch, which places the highlights

  Landscape and portrait screens are framed separately; a phone is not a cropped desktop.
  Kept free of three.js so the page can read the timings without loading it.
*/
const TAU = Math.PI * 2;

export const HERO_STILL = { turn: [-0.32, -0.5, 0.16], dist: 17 }; // how /editorial/hero.webp was rendered

export const SHOTS = {
  landscape: [
    { at: [0, 0.02], ...HERO_STILL, look: [0, 0], frame: [0.2, 0], open: 0, light: 1, room: 0 },
    { at: [0.15, 0.28], turn: [-0.62, -0.34, 0.2], dist: 7.4, look: [0.15, 0.2], frame: [0.23, 0], open: 0, light: 1, room: 0.25 },
    { at: [0.37, 0.47], turn: [-0.16, -1.24, 0.05], dist: 10.6, look: [0.2, 0], frame: [0.18, 0], open: 0, light: 1, room: 0.5 },
    { at: [0.57, 0.69], turn: [0.18, Math.PI + 0.42, -0.06], dist: 8.6, look: [0, 0], frame: [-0.21, 0], open: 0, light: 1.15, room: 0 },
    { at: [0.81, 0.94], turn: [-0.26, TAU - 1.0, 0.08], dist: 19.5, look: [0, 0], frame: [0.13, 0], open: 1, light: 1.1, room: 0.15 },
    { at: [1, 1], turn: [-0.1, TAU, 0], dist: 15, look: [0, 0], frame: [0, 0], open: 0, light: 0.12, room: 0 },
  ],
  portrait: [
    { at: [0, 0.02], ...HERO_STILL, dist: 27, look: [0, 0], frame: [0, -0.19], open: 0, light: 1, room: 0 },
    { at: [0.15, 0.28], turn: [-0.62, -0.34, 0.2], dist: 13, look: [0.1, 0.1], frame: [0, -0.2], open: 0, light: 1, room: 0.25 },
    { at: [0.37, 0.47], turn: [-0.16, -1.24, 0.05], dist: 18, look: [0, 0], frame: [0, -0.19], open: 0, light: 1, room: 0.5 },
    { at: [0.57, 0.69], turn: [0.18, Math.PI + 0.42, -0.06], dist: 17.5, look: [0, 0], frame: [0, -0.19], open: 0, light: 1.15, room: 0 },
    // Laid on its side and opened upward: a tall stack, with the bracelet leaving left and right.
    { at: [0.81, 0.94], turn: [-1.2, TAU - 0.12, 1.42], dist: 35, look: [0, 0], frame: [0, -0.16], open: 1, light: 1.1, room: 0.15 },
    { at: [1, 1], turn: [-0.1, TAU, 0], dist: 24, look: [0, 0], frame: [0, 0], open: 0, light: 0.12, room: 0 },
  ],
};

// When each block of text is on screen. Between them the camera moves and the page is quiet.
export const SCENES = [
  { from: 0, to: 0.07, mid: 0 },
  { from: 0.13, to: 0.3, mid: 0.215 },
  { from: 0.35, to: 0.49, mid: 0.42 },
  { from: 0.55, to: 0.71, mid: 0.63 },
  { from: 0.78, to: 0.955, mid: 0.875 },
];

export const sceneAt = (p) => SCENES.findIndex((s) => p >= s.from && p <= s.to);

const ease = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a, b, t) => a + (b - a) * t;

// Writes the framing at progress p into `out` (reused every frame, so nothing is allocated).
export function shotAt(shots, p, out) {
  let i = 0;
  while (i < shots.length - 1 && p > shots[i + 1].at[0]) i++;
  const a = shots[i];
  const b = shots[i + 1] ?? a;
  const span = b.at[0] - a.at[1];
  const t = p <= a.at[1] || span <= 0 ? 0 : ease(Math.min(1, (p - a.at[1]) / span));
  for (let k = 0; k < 3; k++) out.turn[k] = lerp(a.turn[k], b.turn[k], t);
  for (let k = 0; k < 2; k++) {
    out.look[k] = lerp(a.look[k], b.look[k], t);
    out.frame[k] = lerp(a.frame[k], b.frame[k], t);
  }
  out.dist = lerp(a.dist, b.dist, t);
  out.open = lerp(a.open, b.open, t);
  out.light = lerp(a.light, b.light, t);
  out.room = lerp(a.room, b.room, t);
  return out;
}

export const newShot = () => ({ turn: [0, 0, 0], look: [0, 0], frame: [0, 0], dist: 17, open: 0, light: 1, room: 0 });
