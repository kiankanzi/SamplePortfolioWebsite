import { ease, isLite, slowTick } from "@/lib/lite";
import { prefersReducedMotion } from "@/lib/scroll";

/*
  The assistant's orb: a glass sphere with ribbons of light flowing inside it, drawn by one
  small fragment shader on a canvas no larger than the orb (no 3D library).
  There is a single orb. It lives in whichever slot asks for it (the launcher, the welcome
  screen or the panel's header) and flies from one to the next.
  It idles at 30 frames a second, shares the site's ambient beat, and stops in hidden tabs.
*/
export type Mood = "idle" | "listen" | "think" | "speak";
export type Orb = {
  moveTo(slot: HTMLElement): void;
  setMood(mood: Mood): void;
  dispose(): void;
};

const ENERGY: Record<Mood, number> = { idle: 0, listen: 0.3, think: 1, speak: 0.55 };

const VERTEX = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
const FRAGMENT = `
precision highp float;
uniform float size, time, energy, light;
uniform vec2 look;

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / size * 1.03;
  float d = length(p);
  float cover = 1. - smoothstep(1. - 4. / size, 1., d);
  if (cover <= 0.) { gl_FragColor = vec4(0.); return; }

  // The point on the glass, and the ray bent into the sphere.
  vec3 n = vec3(p, sqrt(max(0., 1. - d * d)));
  vec3 ray = refract(vec3(0., 0., -1.), n, .74);
  float depth = 2. * dot(-ray, n);

  // Ribbons: thin sheets of light folded by slow waves, gathered along the ray. Seen
  // edge-on they brighten to near white; seen flat they are a faint blue veil.
  vec3 glow = vec3(0.);
  float fold = .34 + energy * .12;
  float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5);
  for (int i = 0; i < 22; i++) {
    vec3 q = n + ray * depth * (float(i) + .3 + jitter * .4) / 22.;
    float inside = smoothstep(.02, .55, 1. - dot(q, q));
    q.xz *= turn(time * .45 + look.x * .8);
    q.yz *= turn(.55 - look.y * .6);
    q += fold * sin(q.yzx * 2.6 + time * vec3(.8, 1.1, .7));
    q += fold * .45 * sin(q.zxy * 4.4 - time * vec3(1.1, .7, .9));
    float a = q.y + .2 * sin(q.x * 2.2 + time);
    float b = q.x * .8 - q.z * .6 + .25 * sin(q.y * 3. - time * .8);
    float sheetA = .012 / (.012 + a * a);
    float sheetB = .007 / (.007 + b * b);
    float veil = inside * (sheetA * sheetA + .6 * sheetB * sheetB + .03);
    glow += veil * mix(vec3(.03, .2, .95), vec3(.3, .58, 1.), smoothstep(-.4, .8, q.x + q.z));
  }
  glow *= .18 + energy * .07;
  glow *= smoothstep(.12, 1.05 - energy * .25, glow.b); // black glass between the threads
  glow += glow * glow * .8;

  // Glass: nearly black inside, a thin bright rim on the lit side, light pooling opposite.
  vec2 lamp = normalize(vec2(-.5 + look.x * .5, .8 + look.y * .5));
  float side = dot(p / max(d, .001), lamp);
  float rim = pow(1. - n.z, 3.2);
  vec3 color = mix(vec3(.004, .009, .03), vec3(.012, .06, .2), .5 + .5 * dot(p, lamp));
  color += light * vec3(.01, .07, .22);
  color += glow;
  color += vec3(.3, .52, 1.) * rim * (.16 + .75 * smoothstep(-.1, 1., side) + .5 * smoothstep(.1, 1., -side));
  color += vec3(.1, .3, .9) * smoothstep(.45, 1., d) * smoothstep(.2, 1., -side) * .35;
  float arc = smoothstep(.055, .0, abs(d - .87)) * smoothstep(.78, .99, side);
  color += vec3(.9, .95, 1.) * (arc * .5 + pow(max(0., dot(n, normalize(vec3(lamp, .75)))), 14.) * .1);
  color = 1. - exp(-color * 1.5);
  gl_FragColor = vec4(color * cover, cover);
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

/* Returns null where WebGL is missing; the slots then keep their CSS orb. */
export function createOrb(): Orb | null {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "low-power" });
  const prog = context && program(context);
  if (!context || !prog) return null;
  const gl = context;

  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(prog, 0, "a");
  gl.vertexAttribPointer(gl.getAttribLocation(prog, "a"), 2, gl.FLOAT, false, 0, 0);
  const at = (name: string) => gl.getUniformLocation(prog, name);
  const u = { size: at("size"), time: at("time"), energy: at("energy"), light: at("light"), look: at("look") };

  const root = document.documentElement;
  const still = prefersReducedMotion();
  const lite = isLite();
  const aim = { x: 0, y: 0, tx: 0, ty: 0 };
  let energy = 0;
  let target = 0;
  let time = 4; // a good first frame
  let last = 0;
  let raf = 0;
  let flight: Animation | null = null;

  const draw = () => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(u.size, canvas.width);
    gl.uniform1f(u.time, time);
    gl.uniform1f(u.energy, energy);
    gl.uniform1f(u.light, root.dataset.theme === "light" ? 1 : 0);
    gl.uniform2f(u.look, aim.x, aim.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    // Calm: the shared 30 fps beat. Lively, on a computer: every frame.
    if ((lite || (target === 0 && energy < 0.02)) && !slowTick(now)) return;
    const f = last ? Math.min(6, (now - last) / (1000 / 60)) : 1;
    last = now;
    energy += (target - energy) * ease(0.07, f);
    aim.x += (aim.tx - aim.x) * ease(0.06, f);
    aim.y += (aim.ty - aim.y) * ease(0.06, f);
    time += (f / 60) * (0.55 + energy * 1.9);
    draw();
  };
  const run = () => {
    if (still) {
      draw();
      return;
    }
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  };
  const rest = () => {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
  };

  const onVisibility = () => (document.hidden ? rest() : run());
  // The orb turns a little towards the pointer.
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const r = canvas.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    const far = Math.hypot(dx, dy) + 160;
    aim.tx = dx / far;
    aim.ty = -dy / far;
  };
  const theme = new MutationObserver(run);
  theme.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", onVisibility);
  if (!still) window.addEventListener("pointermove", onMove, { passive: true });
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
      slot.append(canvas);
      const px = Math.round(slot.clientWidth * Math.min(2, window.devicePixelRatio || 1));
      canvas.width = canvas.height = px;
      draw();
      run();
      root.classList.add("orb-on");
      const to = canvas.getBoundingClientRect();
      if (!from?.width || still) return;
      const x = from.left + from.width / 2 - to.left - to.width / 2;
      const y = from.top + from.height / 2 - to.top - to.height / 2;
      flight = canvas.animate(
        [{ transform: `translate(${x}px, ${y}px) scale(${from.width / to.width})` }, { transform: "none" }],
        { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    },
    setMood(mood) {
      target = ENERGY[mood];
    },
    dispose() {
      rest();
      flight?.cancel();
      theme.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      root.classList.remove("orb-on");
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
