import * as THREE from "three";
import { MARK_POLYGONS } from "@/lib/brand";
import { ease } from "@/lib/lite";

/*
  The particle world behind every page. One cloud of soft, glowing points morphs between
  shapes as the visitor scrolls from section to section: the dotted Earth with connection
  arcs, orbit rings, a flowing lattice, a gallery tunnel, a starfield and the logo mark.
  Each particle travels with its own delay and a slight swirl, so the morph reads as a fluid.
  Every shape is uploaded to the GPU once; the morph itself runs in the vertex shader, so
  scrolling between sections costs the main thread only a few uniforms per frame.
*/

export type ShapeKey = "earth" | "rings" | "lattice" | "tunnel" | "stars" | "mark";
export const SHAPES: ShapeKey[] = ["earth", "rings", "lattice", "tunnel", "stars", "mark"];

export type WorldScene = {
  /** Blend from shape a to shape b by t (0..1). */
  setMorph: (a: ShapeKey, b: ShapeKey, t: number) => void;
  /** Draws one frame. velocity is the scroll speed per 60 fps frame; f is how many such frames passed since the last draw. */
  update: (time: number, px: number, py: number, velocity: number, dim: number, f?: number) => void;
  /** Light pages draw dark particles with normal blending; dark pages draw glowing light ones. */
  setTheme: (light: boolean) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
};

const smooth = (t: number) => t * t * (3 - 2 * t);
/* Gives the main thread back between setup steps, so no single task runs long. */
const idle = () =>
  new Promise<void>((resolve) =>
    typeof requestIdleCallback === "function" ? requestIdleCallback(() => resolve(), { timeout: 500 }) : setTimeout(resolve, 16),
  );
/* Ends the current task without waiting for a quiet moment: a frame can be drawn in between. */
const pause = () => new Promise<void>((resolve) => setTimeout(resolve, 0));
const rand = (seed: number) => {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};

/* Each shape is centred where it should sit on screen. */
const OFFSET: Record<ShapeKey, [number, number, number]> = {
  earth: [0, 0.25, 0],
  rings: [-2.4, 0, 0],
  lattice: [0, -0.6, 0],
  tunnel: [0, 0, 0],
  stars: [0, 0, 0],
  mark: [-2.2, 0, 0],
};
/* The flat logo faces the camera (no spin), like the lattice and tunnel. */
const SPIN: Record<ShapeKey, number> = { earth: 1, rings: 0.6, lattice: 0, tunnel: 0, stars: 0.15, mark: 0 };

function landSampler(): Promise<(lat: number, lon: number) => boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = "/globe/land.png";
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      if (!ctx) return resolve(() => false);
      ctx.drawImage(img, 0, 0);
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      resolve((lat, lon) => {
        const x = Math.floor(((lon + 180) / 360) * (c.width - 1));
        const y = Math.floor(((90 - lat) / 180) * (c.height - 1));
        return d[(y * c.width + x) * 4] > 127;
      });
    };
    img.onerror = () => resolve(() => false);
  });
}

const toVec = (lat: number, lon: number, r: number): [number, number, number] => {
  const la = (lat * Math.PI) / 180;
  const lo = (lon * Math.PI) / 180;
  return [r * Math.cos(la) * Math.sin(lo), r * Math.sin(la), r * Math.cos(la) * Math.cos(lo)];
};

async function buildShapes(n: number): Promise<Record<ShapeKey, Float32Array>> {
  const r = rand(7);
  const land = await landSampler();
  const out = {} as Record<ShapeKey, Float32Array>;
  const make = (fill: (i: number, a: Float32Array) => void) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) fill(i, a);
    return a;
  };

  // Each shape is a few tens of milliseconds of work on a phone: build them one per task,
  // so the first screen's entrance keeps its frames (and the Earth still arrives promptly).
  await pause();
  // Earth: land dots on a sphere (sampled on an even grid), a thin shell of atmosphere.
  const R = 2.55;
  const landPts: [number, number, number][] = [];
  const rows = 200;
  for (let i = 0; i < rows; i++) {
    const lat = -90 + (180 * (i + 0.5)) / rows;
    const cols = Math.max(1, Math.round(rows * 2 * Math.cos((lat * Math.PI) / 180)));
    for (let j = 0; j < cols; j++) {
      const lon = -180 + (360 * (j + 0.5)) / cols;
      if (land(lat, lon)) landPts.push(toVec(lat, lon, R));
    }
  }
  out.earth = make((i, a) => {
    if (landPts.length && i < n * 0.86) {
      const p = landPts[Math.floor(r() * landPts.length)];
      a.set([p[0] + (r() - 0.5) * 0.02, p[1] + (r() - 0.5) * 0.02, p[2] + (r() - 0.5) * 0.02], i * 3);
    } else {
      const u = r() * 2 - 1;
      const th = r() * Math.PI * 2;
      const rr = R * (1.02 + r() * 0.04);
      const s = Math.sqrt(1 - u * u);
      a.set([rr * s * Math.cos(th), rr * u, rr * s * Math.sin(th)], i * 3);
    }
  });

  await pause();
  // Orbit rings: four tilted orbits, one per figure in the stats.
  const rings = [
    { r: 1.1, tilt: 0.3 },
    { r: 1.75, tilt: -0.5 },
    { r: 2.4, tilt: 0.9 },
    { r: 3.05, tilt: -0.2 },
  ];
  out.rings = make((i, a) => {
    const k = i % rings.length;
    const { r: rr, tilt } = rings[k];
    const th = r() * Math.PI * 2;
    const j = (r() - 0.5) * 0.06 * (k + 1);
    const x = (rr + j) * Math.cos(th);
    const z = (rr + j) * Math.sin(th);
    const y = (r() - 0.5) * 0.05;
    a.set([x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)], i * 3);
  });

  await pause();
  // Lattice: a wide grid of points on a gently waving sheet.
  const gw = Math.ceil(Math.sqrt(n * 1.8));
  const gh = Math.ceil(n / gw);
  out.lattice = make((i, a) => {
    const gx = (i % gw) / (gw - 1) - 0.5;
    const gz = Math.floor(i / gw) / (gh - 1) - 0.5;
    const x = gx * 13;
    const z = gz * 8 - 1;
    a.set([x, Math.sin(x * 0.7) * 0.35 + Math.cos(z * 0.9) * 0.3, z], i * 3);
  });

  await pause();
  // Gallery tunnel: rectangular frames receding into the distance.
  out.tunnel = make((i, a) => {
    const frames = 14;
    const f = i % frames;
    const z = 2 - f * 1.35;
    const w = 3.6;
    const h = 2.2;
    const per = 2 * (w + h);
    let d = r() * per;
    let x: number;
    let y: number;
    if (d < w) [x, y] = [d - w / 2, h / 2];
    else if ((d -= w) < h) [x, y] = [w / 2, h / 2 - d];
    else if ((d -= h) < w) [x, y] = [w / 2 - d, -h / 2];
    else [x, y] = [-w / 2, -h / 2 + (d - w)];
    a.set([x + (r() - 0.5) * 0.03, y + (r() - 0.5) * 0.03, z + (r() - 0.5) * 0.05], i * 3);
  });

  await pause();
  // Starfield: a deep shell all around the camera.
  out.stars = make((i, a) => {
    const u = r() * 2 - 1;
    const th = r() * Math.PI * 2;
    const rr = 5 + r() * 9;
    const s = Math.sqrt(1 - u * u);
    a.set([rr * s * Math.cos(th), rr * u * 0.7, rr * s * Math.sin(th) - 3], i * 3);
  });

  await pause();
  // Logo mark: the folded-ribbon R as a shallow slab of points, facing the camera.
  const K = 3.9 / 164.8;
  const inside = (x: number, y: number, poly: number[]) => {
    let hit = false;
    for (let a = 0, b = poly.length - 2; a < poly.length; b = a, a += 2) {
      const [xa, ya, xb, yb] = [poly[a], poly[a + 1], poly[b], poly[b + 1]];
      if (ya > y !== yb > y && x < ((xb - xa) * (y - ya)) / (yb - ya) + xa) hit = !hit;
    }
    return hit;
  };
  out.mark = make((i, a) => {
    let x = 0;
    let y = 0;
    for (let tries = 0; tries < 60; tries++) {
      x = r() * 164.8;
      y = r() * 81;
      if (MARK_POLYGONS.some((p) => inside(x, y, p))) break;
    }
    a.set([(x - 82.4) * K, (40.5 - y) * K, (r() - 0.5) * 0.28], i * 3);
  });

  return out;
}

const vert = /* glsl */ `
  attribute vec3 aTarget;
  attribute float aRand;
  attribute float aDelay;
  attribute float aPhase;
  uniform float uSize;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uMix;
  uniform float uFestive;
  varying float vRand;
  varying float vDepth;
  varying float vLamp;
  void main() {
    // Each particle leaves on its own schedule and swirls a little on the way.
    float k = clamp(uMix * 1.6 - aDelay * 0.6, 0.0, 1.0);
    k = k * k * (3.0 - 2.0 * k);
    float w = sin(3.14159265 * uMix) * (0.6 + aRand * 0.8);
    vec3 p = mix(position, aTarget, k);
    p.x += sin(uTime * 0.6 + aPhase) * 0.25 * w;
    p.y += cos(uTime * 0.5 + aPhase * 1.3) * 0.25 * w;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    float tw = 0.75 + 0.25 * sin(uTime * (1.0 + aRand * 2.0) + aRand * 40.0);
    gl_PointSize = uSize * uPixelRatio * (0.55 + aRand * 0.9) * tw / -mv.z;
    // At Christmas one point in a hundred is larger: small gold, red and green lights.
    vLamp = aRand > 0.8 && aRand < 0.81 ? uFestive : 0.0;
    gl_PointSize *= 1.0 + vLamp * 2.1;
    vRand = aRand;
    vDepth = clamp((-mv.z - 3.0) / 14.0, 0.0, 1.0);
  }
`;
const frag = /* glsl */ `
  uniform float uOpacity;
  uniform vec3 uBase;
  uniform vec3 uBlue;
  uniform vec3 uLights[3];
  varying float vRand;
  varying float vDepth;
  varying float vLamp;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d = length(c);
    float a = smoothstep(0.5, 0.0, d);
    a *= a;
    vec3 col = vRand > 0.84 ? uBlue : uBase;
    if (vLamp > 0.0) col = vRand < 0.8066 ? uLights[0] : vRand < 0.8084 ? uLights[1] : uLights[2];
    gl_FragColor = vec4(col, a * uOpacity * (1.0 - vDepth * 0.65));
  }
`;

export async function createWorldScene(canvas: HTMLCanvasElement, count: number): Promise<WorldScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
  const dpr = Math.min(window.devicePixelRatio || 1, count > 10000 ? 1.75 : 1.5);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  camera.position.set(0, 0, 9);

  await idle();
  const shapes = await buildShapes(count);
  await idle();
  // One attribute per shape, uploaded once; a morph only swaps which two are bound.
  const attrs = Object.fromEntries(SHAPES.map((k) => [k, new THREE.BufferAttribute(shapes[k], 3)])) as Record<
    ShapeKey,
    THREE.BufferAttribute
  >;
  const geo = new THREE.BufferGeometry();
  const rnd = new Float32Array(count);
  const delay = new Float32Array(count);
  const phase = new Float32Array(count);
  const r = rand(11);
  for (let i = 0; i < count; i++) {
    rnd[i] = r();
    delay[i] = r();
    phase[i] = i;
  }
  geo.setAttribute("position", attrs.earth);
  geo.setAttribute("aTarget", attrs.earth);
  geo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
  geo.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
  geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));

  const mat = new THREE.ShaderMaterial({
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uSize: { value: 38 },
      uTime: { value: 0 },
      uMix: { value: 0 },
      uPixelRatio: { value: dpr },
      uOpacity: { value: 0.9 },
      uBase: { value: new THREE.Color(0.86, 0.9, 1.0) },
      uBlue: { value: new THREE.Color(0.36, 0.56, 0.94) },
      uLights: { value: [new THREE.Color(1, 0.72, 0.34), new THREE.Color(1, 0.3, 0.24), new THREE.Color(0.24, 0.86, 0.5)] },
      uFestive: { value: document.documentElement.classList.contains("festive") ? 1 : 0 },
    },
  });
  const points = new THREE.Points(geo, mat);
  // Positions move in the shader, so the CPU-side bounds are not meaningful.
  points.frustumCulled = false;
  const body = new THREE.Group();
  body.add(points);
  scene.add(body);

  // Connection arcs from Tehran, shown with the Earth; pulses travel along them.
  const arcs = new THREE.Group();
  body.add(arcs);
  const hub = { lat: 35.69, lon: 51.39 };
  const cities = [
    [51.51, -0.13],
    [52.52, 13.4],
    [41.01, 28.97],
    [25.2, 55.27],
    [19.08, 72.88],
    [30.04, 31.24],
    [1.35, 103.82],
    [40.71, -74.0],
  ];
  const arcMat = new THREE.LineBasicMaterial({ color: 0x5b8ff0, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending });
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xbcd2ff, transparent: true, blending: THREE.AdditiveBlending });
  const pulseGeo = new THREE.SphereGeometry(0.035, 12, 8);
  const curves: THREE.QuadraticBezierCurve3[] = [];
  const pulses: THREE.Mesh[] = [];
  const arcGeos: THREE.BufferGeometry[] = [];
  const a0 = new THREE.Vector3(...toVec(hub.lat, hub.lon, 2.56));
  for (const [lat, lon] of cities) {
    const b0 = new THREE.Vector3(...toVec(lat, lon, 2.56));
    const mid = a0.clone().add(b0).multiplyScalar(0.5);
    mid.setLength(2.56 + a0.distanceTo(b0) * 0.42);
    const curve = new THREE.QuadraticBezierCurve3(a0, mid, b0);
    curves.push(curve);
    const g = new THREE.BufferGeometry().setFromPoints(curve.getPoints(64));
    arcGeos.push(g);
    arcs.add(new THREE.Line(g, arcMat));
    const p = new THREE.Mesh(pulseGeo, pulseMat);
    pulses.push(p);
    arcs.add(p);
  }
  const hubDot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), pulseMat);
  hubDot.position.copy(a0);
  arcs.add(hubDot);

  // In season the Earth hangs like a bauble, with a string of lights round it.
  const season = mat.uniforms.uFestive.value;
  const festive = season
    ? await import("@/components/world/festive-world")
        .then((m) => m.createFestiveWorld(2.55, dpr, count <= 10000))
        .catch(() => null)
    : null;
  if (festive) body.add(festive.group);

  let from: ShapeKey = "earth";
  let to: ShapeKey = "earth";
  let mix = 0;
  let spin = 0;
  let earthWeight = 1;
  const offset = new THREE.Vector3(...OFFSET.earth);
  let wide = true;

  const setMorph = (a: ShapeKey, b: ShapeKey, t: number) => {
    if (a !== from) geo.setAttribute("position", attrs[a]);
    if (b !== to) geo.setAttribute("aTarget", attrs[b]);
    from = a;
    to = b;
    mix = t;
    mat.uniforms.uMix.value = t;
  };

  const resize = (w: number, h: number) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    wide = camera.aspect > 1;
    camera.position.z = wide ? 9 : 13.5;
    camera.updateProjectionMatrix();
  };

  const update = (time: number, px: number, py: number, velocity: number, dim: number, f = 1) => {
    // Where the cloud sits and how fast it turns blend with the morph. Everything that
    // moves per frame is scaled by f, so the world keeps its pace at any frame rate.
    const oa = OFFSET[from];
    const ob = OFFSET[to];
    const k = smooth(mix);
    const sx = wide ? 1 : 0.25;
    offset.set((oa[0] + (ob[0] - oa[0]) * k) * sx, oa[1] + (ob[1] - oa[1]) * k + (wide ? 0 : 0.9), 0);
    body.position.lerp(offset, ease(0.08, f));
    const spinSpeed = SPIN[from] + (SPIN[to] - SPIN[from]) * k;
    spin += (0.0022 * spinSpeed + Math.abs(velocity) * 0.00004 * spinSpeed) * f;
    // Shapes that face the camera (lattice, tunnel) ease back to zero turn.
    const facing = 1 - Math.min(1, spinSpeed * 2);
    const turn = spin - Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
    body.rotation.y = turn * (1 - facing) + -0.35;
    body.rotation.x = 0.18 + py * 0.08 + velocity * 0.0002;
    body.rotation.z = px * 0.04;

    earthWeight = (from === "earth" ? 1 - k : 0) + (to === "earth" ? k : 0);
    arcs.visible = earthWeight > 0.02;
    arcMat.opacity = 0.75 * earthWeight;
    pulseMat.opacity = earthWeight;
    festive?.update(time, earthWeight * dim);
    // On the Earth the string does the talking; the other shapes carry their own lights.
    mat.uniforms.uFestive.value = season * (1 - 0.8 * earthWeight);
    pulses.forEach((p, i) => {
      const u = (time * 0.18 + i * 0.137) % 1;
      p.position.copy(curves[i].getPoint(u));
    });

    camera.position.x += (px * 0.35 - camera.position.x) * ease(0.05, f);
    camera.position.y += (py * 0.25 - camera.position.y) * ease(0.05, f);
    camera.lookAt(0, 0, 0);
    mat.uniforms.uTime.value = time;
    mat.uniforms.uOpacity.value = 0.9 * dim;
    renderer.render(scene, camera);
  };

  // Compile the shaders off the main thread where the browser allows it, before the first frame.
  await renderer.compileAsync(scene, camera).catch(() => undefined);

  const dispose = () => {
    geo.dispose();
    mat.dispose();
    arcMat.dispose();
    pulseMat.dispose();
    pulseGeo.dispose();
    arcGeos.forEach((g) => g.dispose());
    hubDot.geometry.dispose();
    festive?.dispose();
    renderer.dispose();
  };

  let light = false;
  const setTheme = (isLight: boolean) => {
    if (isLight === light) return;
    light = isLight;
    const blend = light ? THREE.NormalBlending : THREE.AdditiveBlending;
    mat.blending = blend;
    arcMat.blending = blend;
    pulseMat.blending = blend;
    mat.uniforms.uBase.value.set(light ? 0x1a1f2c : 0xdbe5ff);
    mat.uniforms.uBlue.value.set(light ? 0x074098 : 0x5b8ff0);
    arcMat.color.set(light ? 0x074098 : 0x5b8ff0);
    pulseMat.color.set(light ? 0x0b4fb8 : 0xbcd2ff);
    mat.uniforms.uSize.value = light ? 30 : 38;
    mat.uniforms.uLights.value.forEach((c: THREE.Color, i: number) => c.set(light ? [0xb06f08, 0xc9281d, 0x0f7a45][i] : [0xffc069, 0xff5546, 0x4be08f][i]));
    festive?.setTheme(light);
    [mat, arcMat, pulseMat].forEach((m) => (m.needsUpdate = true));
  };

  return { setMorph, update, resize, dispose, setTheme };
}
