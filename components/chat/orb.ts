import { isLite, slowTick } from "@/lib/lite";
import { prefersReducedMotion } from "@/lib/scroll";

/*
  The assistant's logo: a satin black ball with two porcelain eyes that lean like the strokes
  of the Ravand mark, drawn by one small fragment shader on a canvas no larger than the logo
  (no 3D library). There is a single one. It lives in whichever slot asks for it (the
  launcher, the welcome screen or the panel's header) and turns once as it flies to the next.
  At rest it faces the visitor, breathes and blinks, and every few seconds plays one short act.
  The conversation sets its mood, and a mood ends whatever act is on.
  Every part of the pose follows its target on a spring, so anything can be interrupted halfway.
  The slots size it (globals.css); the canvas redraws at the slot's own pixels whenever the
  viewport, the zoom or the screen changes. Between two movements the shader does not run
  (breathing only shifts the canvas), and everything stops in hidden tabs.
*/
export type Mood = "idle" | "listen" | "think" | "speak";
export type Act = keyof typeof ACTS;
export type Orb = {
  moveTo(slot: HTMLElement): void;
  /** act: something to play once on the way into the mood. */
  setMood(mood: Mood, act?: Act): void;
  play(act: Act): void;
  dispose(): void;
};

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAGMENT = `
precision highp float;
uniform float size, tilt, happy, glow, glint;
uniform vec2 turn, gaze, open, tall, lift, rim;

mat3 pose() {
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = -sin(turn.y), cz = cos(tilt), sz = sin(tilt);
  return mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx) * mat3(cz, sz, 0., -sz, cz, 0., 0., 0., 1.);
}

// One eye, p from its centre: a pill that leans like the strokes of the Ravand mark. tall 0 makes
// it a dot, open 0 closes it to a short line. For a smile it shrinks to a dot first (happy .5),
// which then opens into an arc (happy 1).
float eye(vec2 p, float open, float tall) {
  float shrink = min(1., happy * 2.), bend = max(0., happy * 2. - 1.);
  float lean = .262 * open * (1. - shrink), c = cos(lean), s = sin(lean);
  vec2 q = abs(mat2(c, s, -s, c) * p) - vec2(.07 * (1. - open) * (1. - open) * (1. - open), .2 * tall * open * (1. - shrink));
  float pill = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - mix(.032, mix(.106, .07, shrink), open);
  vec2 a = vec2(abs(p.x), p.y + .07 * bend);
  float r = .125 * bend;
  float arc = (a.y > 0. ? abs(length(a) - r) : length(a - vec2(r, 0.))) - mix(.07, .05, bend);
  return bend > 0. ? arc : pill;
}
// Both eyes, laid flat on the front of the ball: seen from the front they are two equal straight strokes.
float eyes(vec3 q) {
  vec2 p = q.xy - vec2(0., .055) - gaze;
  float d = min(eye(p + vec2(.292, -lift.x), open.x, tall.x), eye(p - vec2(.292, lift.y), open.y, tall.y));
  return q.z > 0. ? d : max(d, .2);
}

void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / size * 1.07; // the ball, 1.05 wide as seen from here, and a soft edge
  float px = 2.14 / size;
  vec3 ro = vec3(0., 0., 4.6), rd = normalize(vec3(p * .976, -4.6));
  float b = dot(ro, rd);
  float edge = length(ro - rd * b); // closest approach to the centre, for a clean edge
  float cover = 1. - smoothstep(1. - px * 1.1, 1. + px * .35, edge);
  if (cover <= 0.) { gl_FragColor = vec4(0.); return; }

  vec3 n = normalize(ro + rd * (-b - sqrt(max(b * b - dot(ro, ro) + 1., 0.))));
  vec3 q = n * pose();
  float away = 1. - max(0., dot(n, -rd)); // 0 in the middle, 1 at the edge

  // Satin black: a calm fall from the light above to the dark below.
  float up = n.y * .5 + .5;
  vec3 col = mix(vec3(.007, .009, .015), vec3(.042, .048, .064), up * up);
  // One soft lamp at the upper left: an oval that follows the curve of the ball.
  vec2 h = mat2(.8, -.6, .6, .8) * (n.xy - vec2(-.42, .56));
  h.y += h.x * h.x * .55;
  float lamp = exp(-dot(h * vec2(2.7, 6.2), h * vec2(2.7, 6.2)));
  col += vec3(.2, .22, .27) * lamp;
  // The edge: a thin cool line all around, and the blue light behind it.
  float side = dot(normalize(n.xy + 1e-5), rim);
  col += vec3(.2, .24, .33) * pow(away, 5.) * (.35 + .65 * up);
  col += vec3(.05, .24, 1.) * pow(away, 3.) * smoothstep(-.3, 1., side) * (.95 + .6 * glow);
  col += vec3(.25, .5, 1.) * pow(away, 7.) * smoothstep(.1, 1., side) * (.7 + .5 * glow);
  // A light that passes over it now and then.
  float band = dot(n.xy, vec2(.86, .5)) - mix(-1.5, 1.5, glint);
  col += vec3(.2, .26, .4) * exp(-band * band * 44.) * (.3 + .7 * away);

  float e = eyes(q), k = .006;
  vec2 g = vec2(eyes(q + vec3(k, 0., 0.)) - e, eyes(q + vec3(0., k, 0.)) - e) / k;
  float slope = max(length(g), .35);
  // The ball turns away from us towards its edge, so the same step on it covers less of the screen.
  float soft = px * 1.05 / max(.35, q.z);
  float lit = 1. - smoothstep(-soft, soft, e / slope);
  col += vec3(.03, .12, .5) * exp(-max(e, 0.) * 13.) * (.16 + .9 * glow);
  // Pressed in a little: a fine shade above them, a fine light below.
  float rimline = smoothstep(.03, .0, abs(e)) * (1. - lit);
  col *= 1. - .45 * rimline * smoothstep(-.4, .8, -g.y / slope);
  vec3 white = mix(vec3(.78, .84, .96), vec3(1.), smoothstep(-.32, .3, q.y - gaze.y)) * (1.9 + .35 * glow);
  white *= 1. - .2 * smoothstep(-.045, 0., e);
  col = mix(col, white, lit);
  col = pow(1. - exp(-col * 1.55), vec3(.9));
  gl_FragColor = vec4(col * cover, cover);
}`;

function program(gl: WebGLRenderingContext) {
  const p = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(p, shader);
  }
  gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

/* From one slot to the next along a curve. Out of the launcher it rises first and then moves
   over; every other time it moves over first, which keeps it clear of the name in the header
   and of the text. x, y and scale are where it comes from. */
function flightPath(x: number, y: number, scale: number) {
  const swift = (t: number) => 1 - (1 - t) ** 4;
  const calm = (t: number) => (swift(t) + t * t * (3 - 2 * t)) / 2;
  const [across, along] = y > 0 && scale < 1 ? [calm, swift] : [swift, calm];
  return Array.from({ length: 25 }, (_, i) => {
    const t = i / 24;
    return { transform: `translate(${x * (1 - across(t))}px, ${y * (1 - along(t))}px) scale(${1 + (scale - 1) * (1 - calm(t))})` };
  });
}

/* The pose. Angles in radians: yaw to the right, pitch up. tall is an eye's length (0 is a dot),
   lift its height; rim is where the blue light stands; rise and squash are shares of the size. */
const REST = { yaw: 0, pitch: 0, tilt: 0, eyeX: 0, eyeY: 0, tallL: 1, tallR: 1, liftL: 0, liftR: 0, happy: 0, glow: 0, rim: -0.41, rise: 0, squash: 0 };
type Pose = typeof REST;
type Part = keyof Pose;
const PARTS = Object.keys(REST) as Part[];
/* How quickly each part follows its target, and how firmly it settles (1: without overshoot). */
const PACE: Pose = { yaw: 9, pitch: 9, tilt: 8, eyeX: 16, eyeY: 16, tallL: 20, tallR: 20, liftL: 16, liftR: 16, happy: 17, glow: 7, rim: 6, rise: 21, squash: 24 };
const FIRM: Partial<Pose> = { tilt: 0.75, rise: 0.8, squash: 0.55 };

/* Short acts: how long to hold each pose, one after the other. turn is a full turn on the way,
   shine a light that passes over the ball, blinks how often it blinks. */
type Script = { beats: [number, Partial<Pose>][]; turn?: 1; shine?: 1; blinks?: number };
const smiling = { happy: 1, glow: 0.45 };
const ACTS = {
  look: { beats: [[0.75, { yaw: -0.36, pitch: 0.04 }], [0.85, { yaw: 0.36, pitch: 0.04 }]] },
  wonder: { beats: [[1.15, { pitch: 0.26, yaw: 0.16, tilt: 0.12, tallL: 1.1, tallR: 1.1 }]], blinks: 1 },
  lean: { beats: [[1.1, { tilt: 0.24, yaw: -0.1 }]], blinks: 1 },
  smile: { beats: [[1.25, { ...smiling, tilt: -0.07 }]] },
  shine: { beats: [[0.9, {}]], shine: 1 },
  flutter: { beats: [[0.6, {}]], blinks: 2 },
  pirouette: { beats: [[0.85, {}], [0.7, smiling]], turn: 1 },
  hop: { beats: [[0.12, { squash: 0.1 }], [0.2, { rise: 0.17, squash: -0.07, ...smiling }], [0.16, { squash: 0.08, ...smiling }], [0.75, smiling]] },
  hello: { beats: [[0.18, {}], [1.3, { ...smiling, tilt: 0.1 }]], shine: 1 },
  sorry: { beats: [[1.3, { pitch: -0.24, tilt: 0.1, tallL: 0.45, tallR: 0.45 }]] },
} satisfies Record<string, Script>;
/* What it plays by itself, in a new order every round. */
const IDLE: Act[] = ["look", "smile", "shine", "wonder", "flutter", "lean", "pirouette", "hop"];

const TURN = Math.PI * 2;
const between = (from: number, to: number) => from + Math.random() * (to - from);
const within = (v: number, most: number) => Math.max(-most, Math.min(most, v));

/* Returns null where WebGL is missing; the slots then keep their CSS logo. */
export function createOrb(): Orb | null {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  const prog = context && program(context);
  if (!context || !prog) return null;
  const gl = context;

  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
  const uniforms = new Map<string, WebGLUniformLocation | null>();
  const set = (name: string, x: number, y?: number) => {
    if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(prog, name));
    const at = uniforms.get(name) ?? null;
    if (y === undefined) gl.uniform1f(at, x);
    else gl.uniform2f(at, x, y);
  };

  const root = document.documentElement;
  const still = prefersReducedMotion();
  const lite = isLite();
  const now = { ...REST }; // starts like the CSS logo it takes over from
  const speed = Object.fromEntries(PARTS.map((part) => [part, 0])) as Pose;
  let lid = 1; // 1 open, 0 shut
  let glint = 0; // the passing light: 0 before, 1 after
  let turned = 0; // full turns so far, in radians
  let mood: Mood = "idle";
  let since = 0; // when the mood began; while the visitor types, the last letter
  let act: Script | null = null;
  let begun = 0;
  let next: Act | null = "pirouette"; // it wakes up with a turn
  let nextAt = 0.7;
  let round: Act[] = [];
  let time = 0;
  let blinkAt = 3;
  let blinks = 1;
  let last = 0;
  let raf = 0;
  let flight: Animation | null = null;
  let largest = 0; // while it flies: the larger of its two sizes, so that it stays sharp

  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    set("size", canvas.width);
    set("tilt", now.tilt);
    set("happy", within(now.happy, 1));
    set("glow", now.glow);
    set("glint", glint);
    set("turn", now.yaw % TURN, now.pitch);
    set("gaze", now.eyeX, now.eyeY);
    set("open", lid, lid);
    set("tall", Math.max(0, now.tallL), Math.max(0, now.tallR));
    set("lift", now.liftL, now.liftR);
    set("rim", Math.cos(now.rim), Math.sin(now.rim));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const shift = () => {
    canvas.style.translate = `0 ${(-100 * (now.rise + (mood === "idle" ? 0.026 * Math.sin(time * 1.7) : 0))).toFixed(2)}%`;
    canvas.style.scale = Math.abs(now.squash) > 0.002 ? `${1 + now.squash * 0.6} ${1 - now.squash}` : "";
  };

  const play = (name: Act) => {
    if (still) return;
    act = ACTS[name];
    begun = time;
    if (act.turn) turned += TURN;
    if (act.shine) glint = 0.001;
    if (act.blinks) [blinks, blinkAt] = [act.blinks, time + 0.12];
    next = null;
  };
  /* The next act of the round, after a pause. */
  const plan = () => {
    if (!round.length) round = IDLE.map((name) => [Math.random(), name] as const).sort((a, b) => a[0] - b[0]).map(([, name]) => name);
    next = round.pop() ?? null;
    nextAt = time + between(3, 6);
  };

  /* The pose it is heading for. */
  const aim = (): Pose => {
    const to = { ...REST };
    const t = time - since;
    if (mood === "think") {
      // Two dots take turns, and the light runs around the ball.
      const beat = Math.sin(t * 6);
      Object.assign(to, { tallL: 0, tallR: 0, liftL: 0.075 * beat, liftR: -0.075 * beat, glow: 0.75, pitch: 0.07, yaw: 0.12 * Math.sin(t * 1.3) });
    } else if (mood === "speak") {
      // The eyes rise and fall with the words, each a little differently.
      const voice = (shift: number) => 0.72 + 0.2 * Math.sin(t * 9 + shift) + 0.17 * Math.sin(t * 5.3 + shift * 2);
      Object.assign(to, { tallL: voice(0), tallR: voice(1.9), glow: 0.5, pitch: 0.04 * Math.sin(t * 3.1), tilt: 0.05 * Math.sin(t * 1.7) });
    } else if (mood === "listen") {
      // It looks down at the field and reads along for as long as letters keep coming.
      Object.assign(to, { pitch: -0.2, tilt: 0.09, tallL: 1.08, tallR: 1.08, glow: 0.4, yaw: t < 1.4 ? 0.1 * Math.sin(time * 3.4) : 0 });
    }
    if (act) {
      let left = time - begun;
      const beat = act.beats.find(([length]) => (left -= length) < 0);
      if (beat) Object.assign(to, beat[1]);
      else act = null;
    } else if (mood === "idle") {
      if (!next) plan();
      else if (time > nextAt) play(next);
    }
    to.yaw += turned;
    // Around the ball while it thinks, then the short way back.
    to.rim = mood === "think" ? now.rim - 0.95 : REST.rim + Math.round((now.rim - REST.rim) / TURN) * TURN;
    // The eyes lead, the ball follows.
    to.eyeX = within((to.yaw - now.yaw) * 0.3, 0.09);
    to.eyeY = within((to.pitch - now.pitch) * 0.3, 0.07);
    return to;
  };

  const step = (dt: number) => {
    time += dt;
    const to = aim();
    for (const part of PARTS) {
      const k = part === "yaw" && Math.abs(to.yaw - now.yaw) > 0.9 ? 7 : PACE[part];
      speed[part] += ((to[part] - now[part]) * k * k - 2 * (FIRM[part] ?? 1) * k * speed[part]) * dt;
      now[part] += speed[part] * dt;
    }
    if (glint) glint = glint + dt / 0.85 >= 1 ? 0 : glint + dt / 0.85;
    const shut = (time - blinkAt) / 0.19;
    lid = shut > 0 && shut < 1 ? 1 - Math.sin(Math.PI * shut) : 1;
    if (shut >= 1) {
      blinks--;
      blinkAt = time + (blinks > 0 ? 0.1 : between(2.6, 5.2));
      if (blinks <= 0) blinks = 1;
    }
  };

  const moves = () => lid < 1 || glint > 0 || PARTS.some((part) => part !== "rise" && part !== "squash" && Math.abs(speed[part]) > 0.004);
  let drawn = true;
  const frame = (at: number) => {
    raf = requestAnimationFrame(frame);
    // On a computer a movement gets every frame. Otherwise the site's shared 30 fps beat is enough.
    if ((lite || !(drawn || Math.abs(speed.rise) > 0.01)) && !slowTick(at)) return;
    const dt = last ? Math.min(0.1, (at - last) / 1000) : 1 / 60;
    last = at;
    const steps = Math.ceil(dt * 90);
    for (let i = 0; i < steps; i++) step(dt / steps);
    shift();
    const moving = moves();
    if (moving || drawn) draw(); // and once more when a movement ends
    drawn = moving;
  };
  const run = () => {
    if (!still && !raf && !document.hidden && canvas.isConnected) raf = requestAnimationFrame(frame);
  };
  const rest = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  /* Matches the canvas to its slot. Never fewer than two pixels for each CSS pixel, so that the
     strokes are clean on ordinary screens as well. */
  const fit = () => {
    const width = canvas.parentElement?.clientWidth ?? 0;
    if (!width) return;
    const px = Math.min(420, Math.round(Math.max(width, largest) * Math.max(2, Math.min(3, window.devicePixelRatio || 1))));
    if (canvas.width !== px) canvas.width = canvas.height = px;
    draw(); // at once: sizing a canvas clears it
  };
  const sizes = new ResizeObserver(fit);
  // Zooming, or moving the window to another screen, changes the pixels but not the size in CSS.
  let density: MediaQueryList | null = null;
  const onDensity = () => {
    density?.removeEventListener("change", onDensity);
    density = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    density.addEventListener("change", onDensity);
    fit();
  };

  const onVisibility = () => (document.hidden ? rest() : run());
  document.addEventListener("visibilitychange", onVisibility);
  canvas.addEventListener("webglcontextlost", () => {
    rest();
    canvas.remove();
    root.classList.remove("orb-on");
  });

  return {
    play,
    moveTo(slot) {
      if (canvas.parentElement === slot) return;
      const from = canvas.isConnected ? canvas.getBoundingClientRect() : null;
      flight?.cancel();
      largest = still ? 0 : (from?.width ?? 0);
      slot.append(canvas);
      sizes.disconnect();
      sizes.observe(slot);
      onDensity();
      run();
      root.classList.add("orb-on");
      const to = canvas.getBoundingClientRect();
      if (!from?.width || !to.width || still) return;
      const x = from.left + from.width / 2 - to.left - to.width / 2;
      const y = from.top + from.height / 2 - to.top - to.height / 2;
      flight = canvas.animate(flightPath(x, y, from.width / to.width), { duration: 680 });
      act = null;
      plan();
      turned += x > 0 ? -TURN : TURN; // it turns the way it flies
      flight.onfinish = () => {
        largest = 0;
        fit();
        // Somewhere larger is the welcome screen.
        if (to.width > from.width && mood === "idle") play("hello");
      };
    },
    setMood(to, cue) {
      if (to !== mood || to === "listen") since = time;
      if (to !== mood) act = null;
      mood = to;
      if (cue) play(cue);
      else if (mood === "idle" && !act) plan();
    },
    dispose() {
      rest();
      flight?.cancel();
      sizes.disconnect();
      density?.removeEventListener("change", onDensity);
      document.removeEventListener("visibilitychange", onVisibility);
      root.classList.remove("orb-on");
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
