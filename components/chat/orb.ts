import { isLite, slowTick } from "@/lib/lite";
import { prefersReducedMotion } from "@/lib/scroll";

/*
  The assistant's logo: a satin black ball with two porcelain eyes that lean like the strokes
  of the Ravand mark, drawn by one small fragment shader on a canvas no larger than the logo
  (no 3D library). There is a single one. It lives in whichever slot asks for it (the
  launcher, the welcome screen or the panel's header) and flies from one to the next.
  Its eyes rest on the centre of the screen and, on a computer, follow the mouse. It blinks,
  and the conversation's mood only plays around that gaze.
  The slots size it (globals.css); the canvas redraws at the slot's exact pixels whenever the
  viewport, the zoom or the screen changes, so its edge is sharp at every size.
  Between two movements it holds still and draws nothing, and it stops in hidden tabs.
*/
export type Mood = "idle" | "listen" | "think" | "speak";
export type Orb = {
  moveTo(slot: HTMLElement): void;
  setMood(mood: Mood): void;
  dispose(): void;
};

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAGMENT = `
precision highp float;
uniform float size, lid, wide, glow, tilt;
uniform vec2 turn, gaze;

float box(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }

// A flat lamp seen in direction d: c is where it hangs, b its half size.
float lamp(vec3 d, vec3 c, vec2 b, float r, float roll, float soft) {
  c = normalize(c);
  float z = dot(d, c);
  if (z <= 0.) return 0.;
  vec3 t = normalize(cross(vec3(0., 1., 0.), c));
  float k = cos(roll), s = sin(roll);
  vec2 q = mat2(k, -s, s, k) * vec2(dot(d, t), dot(d, cross(c, t))) / z;
  return 1. - smoothstep(-soft, soft, box(q, b, r));
}
// The room it stands in: a tall window at the upper left, a long lamp above, a blue one behind on the right.
vec3 room(vec3 d, float soft) {
  vec3 c = mix(vec3(.006, .008, .014), vec3(.05, .056, .075), smoothstep(-.2, 1., d.y));
  c += vec3(2.7, 2.85, 3.1) * lamp(d, vec3(-.62, .74, -.02), vec2(.4, .52), .1, .22, .012 + soft) * mix(.35, 1., smoothstep(.3, .95, d.y));
  c += vec3(.55, .62, .78) * lamp(d, vec3(.25, 1., .25), vec2(.9, .1), .1, .1, .1 + soft);
  c += vec3(.15, .51, 1.8) * lamp(d, vec3(.95, -.12, -.55), vec2(.34, .9), .3, 0., .38 + soft);
  return c;
}

mat3 pose() {
  float cy = cos(turn.x), sy = sin(turn.x), cx = cos(turn.y), sx = -sin(turn.y), cz = cos(tilt), sz = sin(tilt);
  return mat3(cy, 0., -sy, 0., 1., 0., sy, 0., cy) * mat3(1., 0., 0., 0., cx, sx, 0., -sx, cx) * mat3(cz, sz, 0., -sz, cz, 0., 0., 0., 1.);
}

// Distance along the surface to the nearer eye; q is a direction in the ball's own frame.
float eyes(vec3 q) {
  if (q.z < 0.) return 9.;
  q = normalize(q);
  float az = atan(q.x, q.z) - gaze.x, el = asin(clamp(q.y, -1., 1.)) - .1 - gaze.y;
  vec2 e = vec2((az - (az > 0. ? .315 : -.315)) * cos(el * .8) - el * .27 * mix(.3, 1., lid), el);
  float h = mix(.026, .205 + wide * .03, lid);
  e.y -= clamp(e.y, -h, h);
  return length(e) - (.112 + wide * .012) * mix(.55, 1., lid);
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
  mat3 m = pose();
  vec3 q = n * m;

  // The eyes are pressed into the surface and softly filled.
  float e = eyes(q), k = .004;
  vec2 g = vec2(
    eyes(normalize(q + vec3(k, 0., 0.))) - eyes(normalize(q - vec3(k, 0., 0.))),
    eyes(normalize(q + vec3(0., k, 0.))) - eyes(normalize(q - vec3(0., k, 0.)))
  ) / (2. * k);
  vec3 grad = m * vec3(g, 0.);
  float bevel = smoothstep(.034, 0., e) * smoothstep(-.02, 0., e);
  float lit = 1. - smoothstep(-px * 1.1, px * 1.1, e);
  vec3 nn = normalize(n - grad * bevel * 1.25 + grad * lit * (1. - smoothstep(0., -.1, e)) * .55);
  vec3 r = reflect(rd, nn);
  float facing = 1. - max(0., dot(nn, -rd));
  float key = max(0., dot(nn, normalize(vec3(-.55, .75, .62))) * .72 + .28);

  vec3 col = vec3(.012, .014, .02) * (1. + .5 * nn.y) + vec3(.03, .034, .045) * key;
  col += room(r, .3) * (.05 + .5 * pow(facing, 5.)) * mix(1., .55, bevel);
  col += vec3(.14, .38, 1.) * pow(facing, 3.4) * smoothstep(-.3, .9, dot(n.xy, vec2(.9165, -.4))) * (.8 + .35 * glow);
  col += vec3(.02, .08, .34) * glow * exp(-max(e, 0.) * 11.) * .5;
  col = mix(col, vec3(.97, .98, 1.) * (1.05 + .75 * key + .15 * glow) + room(r, .05) * .1, lit);
  col = pow(1. - exp(-col * 1.55), vec3(.92));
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

/* Seconds a mouse may lie still before the eyes go back to the centre of the screen. */
const PATIENCE = 3;
/* How quickly each part of the pose follows its target (springs without overshoot). */
const PACE = { yaw: 9, pitch: 9, eyeX: 16, eyeY: 16, wide: 10, glow: 6, tilt: 8 };
type Part = keyof typeof PACE;
const PARTS = Object.keys(PACE) as Part[];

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
  const at = (name: string) => gl.getUniformLocation(prog, name);
  const u = { size: at("size"), lid: at("lid"), wide: at("wide"), glow: at("glow"), tilt: at("tilt"), turn: at("turn"), gaze: at("gaze") };

  const root = document.documentElement;
  const still = prefersReducedMotion();
  const lite = isLite();
  const zero = () => ({ yaw: 0, pitch: 0, eyeX: 0, eyeY: 0, wide: 0, glow: 0, tilt: 0 });
  const now = zero(); // starts facing forward, like the CSS logo it takes over from
  const speed = zero();
  let lid = 1; // 1 open, 0 shut
  let mood: Mood = "idle";
  let since = 0;
  let time = 0;
  let blink = 2.2;
  let spot = { x: 0, y: 0 }; // where the logo stands on the screen
  let measured = 0;
  let mouse: { x: number; y: number } | null = null;
  let moved = 0;
  let last = 0;
  let raf = 0;
  let flight: Animation | null = null;
  let largest = 0; // while it flies: the larger of its two sizes, so that it stays sharp

  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u.size, canvas.width);
    gl.uniform1f(u.lid, lid);
    gl.uniform1f(u.wide, now.wide);
    gl.uniform1f(u.glow, now.glow);
    gl.uniform1f(u.tilt, now.tilt);
    gl.uniform2f(u.turn, now.yaw, now.pitch);
    gl.uniform2f(u.gaze, now.eyeX, now.eyeY);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const measure = () => {
    const box = canvas.parentElement?.getBoundingClientRect();
    if (box?.width) spot = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    measured = time;
  };
  /* The turn that points the eyes at the mouse, or else at the centre of the screen: small
     enough that both eyes stay well inside the ball's edge. */
  const gaze = () => {
    if (mouse && time - moved > PATIENCE) mouse = null;
    const { x, y } = mouse ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const far = Math.hypot(x - spot.x, y - spot.y) + 240;
    return { yaw: ((x - spot.x) / far) * 0.54, pitch: ((spot.y - y) / far) * 0.44 };
  };

  const step = (dt: number) => {
    time += dt;
    const t = time - since;
    const to = { ...zero(), ...gaze() };
    if (mood === "listen") {
      [to.wide, to.glow, to.tilt] = [1, 0.5, 0.12];
    } else if (mood === "think") {
      to.yaw += Math.sin(t * 1.5) * 0.14;
      to.pitch += Math.cos(t * 3) * 0.05;
      to.glow = 0.7 + 0.3 * Math.sin(t * 3);
    } else if (mood === "speak") {
      const beat = Math.sin(t * 5.2);
      to.pitch += beat * 0.055;
      [to.glow, to.wide] = [0.5, 0.25 + 0.25 * beat];
    }
    // The eyes lead, the ball follows.
    to.eyeX = (to.yaw - now.yaw) * 0.32;
    to.eyeY = (to.pitch - now.pitch) * 0.32;
    for (const part of PARTS) {
      const k = PACE[part];
      speed[part] += ((to[part] - now[part]) * k * k - 2 * k * speed[part]) * dt;
      now[part] += speed[part] * dt;
    }
    const shut = (time - blink) / 0.2;
    lid = shut > 0 && shut < 1 ? 1 - Math.sin(Math.PI * shut) : 1;
    if (shut >= 1) blink = time + 2.4 + Math.random() * 2.6;
  };

  let shownLid = 1;
  const frame = (at: number) => {
    raf = requestAnimationFrame(frame);
    const moving = lid < 1 || PARTS.some((part) => Math.abs(speed[part]) > 0.004);
    // On a computer a movement gets every frame. Otherwise the site's shared 30 fps beat is enough.
    if ((lite || !moving) && !slowTick(at)) return;
    const dt = last ? Math.min(0.1, (at - last) / 1000) : 1 / 60;
    last = at;
    if (time - measured > 1) measure();
    const steps = Math.ceil(dt * 90);
    for (let i = 0; i < steps; i++) step(dt / steps);
    if (moving || lid !== shownLid || PARTS.some((part) => Math.abs(speed[part]) > 0.004)) draw();
    shownLid = lid;
  };
  const run = () => {
    if (!still && !raf && !document.hidden && canvas.isConnected) raf = requestAnimationFrame(frame);
  };
  const rest = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  /* Matches the canvas to the pixels its slot covers on this screen. */
  const fit = () => {
    const width = canvas.parentElement?.clientWidth ?? 0;
    if (!width) return;
    measure();
    if (still) Object.assign(now, gaze()); // without motion it simply looks there
    const px = Math.min(420, Math.round(Math.max(width, largest) * Math.min(3, window.devicePixelRatio || 1)));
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
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    mouse = { x: e.clientX, y: e.clientY };
    moved = time;
  };
  const onLeave = () => (mouse = null);
  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("resize", fit);
  if (!still) window.addEventListener("pointermove", onMove, { passive: true });
  root.addEventListener("pointerleave", onLeave);
  canvas.addEventListener("webglcontextlost", () => {
    rest();
    canvas.remove();
    root.classList.remove("orb-on");
  });

  return {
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
      flight.onfinish = () => {
        largest = 0;
        fit();
      };
    },
    setMood(next) {
      if (next === mood) return;
      mood = next;
      since = time;
    },
    dispose() {
      rest();
      flight?.cancel();
      sizes.disconnect();
      density?.removeEventListener("change", onDensity);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      root.classList.remove("orb-on");
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
