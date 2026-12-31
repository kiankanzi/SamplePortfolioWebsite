import * as THREE from "three";

/*
  Christmas in the particle world. The Earth becomes a bauble: a gold cap and ring where it
  hangs from its thread, and a string of small lights wound round it. Everything is points
  and one line, so it belongs to the same world. Loaded only while html.festive is set
  (1 December to 6 January, see lib/ready.ts), and drawn only while the Earth is in view.
*/
export type FestiveWorld = {
  group: THREE.Group;
  /** weight is how much of the Earth is showing (0..1). */
  update: (time: number, weight: number) => void;
  setTheme: (light: boolean) => void;
  dispose: () => void;
};

/* Mostly warm white-gold; red and green are the accents. */
const DARK = { gold: 0xffc069, red: 0xff4a3d, green: 0x3ddc8a, cap: 0xffc668, wire: 0xb08a4a };
const LIGHT = { gold: 0xc77f0a, red: 0xd02f24, green: 0x12804a, cap: 0xc48a1c, wire: 0x8d7340 };

const vert = /* glsl */ `
  attribute vec3 aColor;
  attribute float aSize;
  attribute float aBeat;
  uniform float uTime, uScale;
  varying vec3 vColor;
  varying float vOn;
  varying float vMetal;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    // Lights on the far side of the globe stay dim behind it; aBeat 0 (the cap) never fades or blinks.
    float front = smoothstep(-0.15, 0.55, dot(normalize(normalMatrix * position), normalize(-mv.xyz)));
    float wave = 0.72 + 0.28 * sin(uTime * 1.3 + aBeat * 6.2832);
    vOn = aBeat > 0.0 ? mix(0.1, 1.0, front) * wave : 1.0;
    gl_PointSize = uScale * aSize / -mv.z;
    vColor = aColor;
    // The cap is polished metal: bright bands where its side faces the lamps.
    vMetal = aBeat > 0.0 ? 0.0 : 1.0;
    vec3 n = normalize(normalMatrix * vec3(position.x, 0.02, position.z));
    if (aBeat == 0.0) vColor *= 0.42 + 0.85 * pow(max(0.0, dot(n, vec3(-0.5, 0.0, 0.866))), 5.0) + 0.4 * pow(max(0.0, dot(n, vec3(0.8, 0.0, 0.6))), 9.0);
  }
`;
const bulbs = /* glsl */ `
  uniform float uOpacity, uCore;
  varying vec3 vColor;
  varying float vOn;
  varying float vMetal;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float halo = pow(max(0.0, 1.0 - d), 2.4);
    float core = smoothstep(0.34, 0.12, d);
    vec4 lamp = vec4(mix(vColor, vec3(1.0, 0.96, 0.9), core * uCore), max(halo * 0.8, core) * uOpacity * vOn);
    gl_FragColor = vMetal > 0.5 ? vec4(vColor, smoothstep(1.0, 0.55, d) * uOpacity) : lamp;
  }
`;
const wire = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vOn;
  void main() { gl_FragColor = vec4(vColor, 0.42 * uOpacity * vOn); }
`;

export function createFestiveWorld(radius: number, pixelRatio: number, small: boolean): FestiveWorld {
  const spots: { p: number[]; c: keyof typeof DARK; s: number; b: number }[] = [];

  // The string: five turns from near the top to low on the globe, sagging a little between its fixings.
  const TURNS = 5;
  const FIXINGS = 9; // per turn
  const along = (t: number) => {
    const turn = t * TURNS;
    const lat = ((60 - 112 * t - 5 * Math.abs(Math.sin(turn * FIXINGS * Math.PI))) * Math.PI) / 180;
    const lon = turn * Math.PI * 2;
    const r = radius * 1.03;
    return [r * Math.cos(lat) * Math.sin(lon), r * Math.sin(lat), r * Math.cos(lat) * Math.cos(lon)];
  };
  const thread: number[] = [];
  const total = small ? 78 : 118;
  let walked = 0;
  let length = 0;
  const SEGMENTS = 900;
  const path = Array.from({ length: SEGMENTS + 1 }, (_, i) => along(i / SEGMENTS));
  const gap = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  for (let i = 1; i <= SEGMENTS; i++) length += gap(path[i - 1], path[i]);
  let lit = 0;
  for (let i = 0; i <= SEGMENTS; i++) {
    thread.push(...path[i]);
    if (i) walked += gap(path[i - 1], path[i]);
    // Evenly spaced bulbs, whatever the turn's width.
    if (walked >= ((lit + 0.5) * length) / total && lit < total) {
      const c = lit % 5 === 1 ? "red" : lit % 5 === 3 ? "green" : "gold";
      spots.push({ p: path[i], c, s: small ? 2.9 : 2.3, b: 0.02 + ((lit * 0.618) % 1) * 0.98 });
      lit++;
    }
  }

  // The cap: a ribbed collar, its lid, the ring and the thread it hangs from.
  const foot = radius * 0.995;
  const cap = (p: number[], s: number) => spots.push({ p, c: "cap", s, b: 0 });
  const RIBS = small ? 22 : 30;
  for (let i = 0; i < RIBS * 2; i++) {
    const a = (i / (RIBS * 2)) * Math.PI * 2;
    const r = 0.27 + (i % 2 ? -0.012 : 0.01);
    for (let k = 0; k < 7; k++) cap([r * Math.sin(a), foot + 0.01 + k * 0.024, r * Math.cos(a)], i % 2 ? 0.24 : 0.34);
  }
  for (let ring = 1; ring < 7; ring++) {
    const n = ring * 10;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      cap([ring * 0.042 * Math.sin(a), foot + 0.166, ring * 0.042 * Math.cos(a)], 0.3);
    }
  }
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    cap([0.082 * Math.sin(a), foot + 0.245 + 0.082 * Math.cos(a), 0.01], 0.32);
  }
  for (let i = 0; i < 120; i++) cap([0, foot + 0.33 + i * 0.03, 0.01], 0.2);

  const count = spots.length;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(spots.flatMap((s) => s.p), 3));
  geo.setAttribute("aSize", new THREE.Float32BufferAttribute(spots.map((s) => s.s), 1));
  geo.setAttribute("aBeat", new THREE.Float32BufferAttribute(spots.map((s) => s.b), 1));
  const colors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
  geo.setAttribute("aColor", colors);

  const lineGeo = new THREE.BufferGeometry();
  const n = thread.length / 3;
  lineGeo.setAttribute("position", new THREE.Float32BufferAttribute(thread, 3));
  lineGeo.setAttribute("aSize", new THREE.Float32BufferAttribute(new Float32Array(n), 1));
  lineGeo.setAttribute("aBeat", new THREE.Float32BufferAttribute(new Float32Array(n).fill(0.25), 1));
  const lineColors = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  lineGeo.setAttribute("aColor", lineColors);

  const uniforms = { uTime: { value: 0 }, uScale: { value: 118 * pixelRatio }, uOpacity: { value: 1 }, uCore: { value: 0.75 } };
  const base = { vertexShader: vert, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms };
  const pointMat = new THREE.ShaderMaterial({ ...base, fragmentShader: bulbs });
  const lineMat = new THREE.ShaderMaterial({ ...base, fragmentShader: wire });

  const group = new THREE.Group();
  group.add(new THREE.Line(lineGeo, lineMat), new THREE.Points(geo, pointMat));

  const paint = (light: boolean) => {
    const set = light ? LIGHT : DARK;
    const c = new THREE.Color();
    // The shader writes these as they are, so keep them as sRGB values.
    spots.forEach((s, i) => c.setHex(set[s.c], THREE.LinearSRGBColorSpace).toArray(colors.array, i * 3));
    c.setHex(set.wire, THREE.LinearSRGBColorSpace);
    for (let i = 0; i < n; i++) c.toArray(lineColors.array, i * 3);
    colors.needsUpdate = lineColors.needsUpdate = true;
  };
  paint(false);

  return {
    group,
    update(time, weight) {
      group.visible = weight > 0.02;
      uniforms.uTime.value = time;
      uniforms.uOpacity.value = weight;
    },
    setTheme(light) {
      paint(light);
      uniforms.uCore.value = light ? 0 : 0.75;
      for (const m of [pointMat, lineMat]) {
        m.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
        m.needsUpdate = true;
      }
    },
    dispose() {
      geo.dispose();
      lineGeo.dispose();
      pointMat.dispose();
      lineMat.dispose();
    },
  };
}
