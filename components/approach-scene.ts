import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { isLite } from "@/lib/lite";

/*
  The approach story in 3D, driven by scroll progress p (0..1):
  1. Submission (0–0.34): a form card tilts in, its fields fill, the button presses and the
     card flies off; a ring pings where it lands.
  2. First draft approval (0.3–0.66): a browser window arrives as a wireframe, the design
     blocks pop in one by one, a check badge springs in.
  3. Final build (0.66–1): the site turns isometric and splits into wireframe, design and
     code layers (the code types in), 3D assets orbit it, then the layers collapse into
     the finished site with a completion pulse.
  Every object is procedural: no model files to download.
*/

export type ApproachScene = {
  update: (p: number, t: number, px: number, py: number, enter?: number, side?: number) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const backOut = (t: number) => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
const tiny = (v: number) => Math.max(0.0001, v);
/* Gives the main thread back between setup steps, so building the scene never blocks for long. */
const idle = () =>
  new Promise<void>((resolve) =>
    typeof requestIdleCallback === "function" ? requestIdleCallback(() => resolve(), { timeout: 400 }) : setTimeout(resolve, 16),
  );

/*
  Built in steps (renderer, lighting environment, objects), yielding in between, and the
  shaders are compiled before the first frame, so the section never stutters on arrival.
*/
export async function createApproachScene(canvas: HTMLCanvasElement): Promise<ApproachScene> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  // Phones and tablets draw this scene at a slightly lower density: it fills the screen, so every pixel counts.
  const lite = isLite();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  await idle();
  // The reflection environment is the costliest step of the set-up by far: a small room
  // rendered six ways and blurred level by level, with shaders of its own, and then sampled
  // by every pixel of every frame. The lite tier lights the scene with a sky-and-ground
  // light and a soft fill from the front instead, and gives the surfaces that leaned on
  // the reflections a lighter colour of their own (tone() below), matched by eye to the
  // full version.
  let pmrem: THREE.PMREMGenerator | null = null;
  let env: THREE.Texture | null = null;
  const tone = (full: string, plain: string) => (lite ? plain : full);
  if (lite) {
    const fill = new THREE.DirectionalLight("#ffffff", 1);
    fill.position.set(-2, 1, 8);
    scene.add(new THREE.HemisphereLight("#ffffff", "#a4adc2", 3.4), fill);
  } else {
    pmrem = new THREE.PMREMGenerator(renderer);
    // A 128px environment is plenty for these soft reflections and a quarter of the GPU work of the default.
    env = pmrem.fromScene(new RoomEnvironment(), 0.04, 0.1, 100, { size: 128 }).texture;
    scene.environment = env;
  }

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.4, 11);

  const key = new THREE.DirectionalLight("#ffffff", 1.5);
  key.position.set(4, 6, 6);
  const rim = new THREE.DirectionalLight("#3d7be0", 2.4);
  rim.position.set(-6, -2, -4);
  scene.add(key, rim, new THREE.AmbientLight("#ffffff", 0.25));

  await idle();
  // Coated surfaces. The clear coat is a second layer of highlights on every pixel and by
  // far the largest shader to compile, so the lite tier uses a plain glossier surface
  // instead: one shader shared with the other materials.
  const coated = ({ clearcoat = 0, clearcoatRoughness, ...rest }: THREE.MeshPhysicalMaterialParameters) =>
    lite
      ? new THREE.MeshStandardMaterial({ ...rest, roughness: (rest.roughness ?? 0.5) * (1 - 0.3 * clearcoat) })
      : new THREE.MeshPhysicalMaterial({ ...rest, clearcoat, clearcoatRoughness });
  // Materials (the accent is lifted from #074098 so it reads on the dark panel).
  const m = {
    paper: coated({ color: tone("#f2f3f7", "#ffffff"), roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    graphite: coated({ color: tone("#2a2e38", "#3f4450"), roughness: 0.42, metalness: 0.1, clearcoat: 0.5 }),
    accent: coated({ color: tone("#1f5fd1", "#3c74d8"), roughness: 0.25, clearcoat: 1, emissive: "#074098", emissiveIntensity: 0.35 }),
    soft: new THREE.MeshStandardMaterial({ color: "#c9d5ec", roughness: 0.55 }),
    fill: new THREE.MeshStandardMaterial({ color: tone("#6f9be6", "#94b4ec"), roughness: 0.4, emissive: "#1f5fd1", emissiveIntensity: 0.15 }),
    bar: new THREE.MeshStandardMaterial({ color: "#dfe3ec", roughness: 0.6 }),
    label: new THREE.MeshStandardMaterial({ color: "#b4bac8", roughness: 0.6 }),
    gem: coated({ color: tone("#9fb6e6", "#a9bbe6"), roughness: 0.15, metalness: 0.2, clearcoat: 1, flatShading: true }),
  };
  const lineDesign = new THREE.LineBasicMaterial({ color: "#7d96c4", transparent: true });
  const lineLayer = new THREE.LineBasicMaterial({ color: "#a9bce0", transparent: true });
  const pingMat = new THREE.MeshBasicMaterial({ color: "#3d7be0", transparent: true });
  const burstMat = new THREE.MeshBasicMaterial({ color: "#a9bce0", transparent: true });

  const geos: THREE.BufferGeometry[] = [];
  const keep = <G extends THREE.BufferGeometry>(g: G) => (geos.push(g), g);
  const rbox = (w: number, h: number, d: number, r = Math.min(w, h, d) * 0.45) => keep(new RoundedBoxGeometry(w, h, d, 3, r));
  const mesh = (g: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(g, mat);
    o.position.set(x, y, z);
    return o;
  };
  const frameLines = (w: number, h: number, mat: THREE.LineBasicMaterial, x = 0, y = 0, z = 0) => {
    const l = new THREE.LineSegments(keep(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, 0.01))), mat);
    l.position.set(x, y, z);
    return l;
  };

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- 1. Submission: the form card ---------- */
  const card = new THREE.Group();
  world.add(card);
  card.add(mesh(rbox(2.3, 3.1, 0.12, 0.12), m.paper));
  card.add(mesh(rbox(1.1, 0.14, 0.04, 0.05), m.graphite, 0.45, 1.2, 0.08));
  const fills: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const y = 0.72 - i * 0.55;
    card.add(mesh(rbox(0.5, 0.07, 0.03, 0.03), m.label, 0.65, y + 0.19, 0.07));
    card.add(mesh(rbox(1.8, 0.24, 0.03, 0.08), m.bar, 0, y, 0.07));
    // Fill grows from the right edge (Persian reading direction).
    const g = rbox(1.8, 0.24, 0.035, 0.08);
    g.translate(-0.9, 0, 0);
    const f = mesh(g, m.fill, 0.9, y, 0.075);
    fills.push(f);
    card.add(f);
  }
  card.add(mesh(rbox(1.8, 0.5, 0.03, 0.08), m.bar, 0, -0.98, 0.07));
  const typed = [mesh(rbox(1.3, 0.06, 0.035, 0.03), m.label, 0.2, -0.88, 0.09), mesh(rbox(0.9, 0.06, 0.035, 0.03), m.label, 0.4, -1.04, 0.09)];
  typed.forEach((o) => card.add(o));
  const button = mesh(rbox(1.8, 0.3, 0.06, 0.1), m.accent, 0, -1.45, 0.08);
  card.add(button);

  const ping = mesh(keep(new THREE.TorusGeometry(0.6, 0.015, 12, 96)), pingMat);
  world.add(ping);

  await idle();
  /* ---------- 2. First draft: the browser window and its design ---------- */
  const site = new THREE.Group();
  world.add(site);
  const design = new THREE.Group();
  site.add(design);
  design.add(mesh(rbox(4.2, 2.7, 0.1, 0.1), m.paper));
  for (let i = 0; i < 3; i++) design.add(mesh(keep(new THREE.SphereGeometry(0.045, 16, 12)), m.label, -1.88 + i * 0.15, 1.17, 0.07));
  design.add(mesh(rbox(1.4, 0.12, 0.02, 0.05), m.bar, 0, 1.17, 0.06));

  type Block = { x: number; y: number; w: number; h: number; mat: THREE.Material };
  const blocks: Block[] = [
    { x: 0, y: 0.86, w: 3.8, h: 0.16, mat: m.bar },
    { x: 0.95, y: 0.3, w: 1.8, h: 0.78, mat: m.graphite },
    { x: -0.95, y: 0.3, w: 1.8, h: 0.78, mat: m.accent },
    { x: 1.27, y: -0.68, w: 1.15, h: 0.86, mat: m.soft },
    { x: 0, y: -0.68, w: 1.15, h: 0.86, mat: m.soft },
    { x: -1.27, y: -0.68, w: 1.15, h: 0.86, mat: m.soft },
  ];
  const solids: THREE.Mesh[] = [];
  const wireLayer = new THREE.Group(); // the separate wireframe layer of step 3
  site.add(wireLayer);
  wireLayer.add(frameLines(4.2, 2.7, lineLayer));
  for (const b of blocks) {
    design.add(frameLines(b.w, b.h, lineDesign, b.x, b.y, 0.07));
    const s = mesh(rbox(b.w, b.h, 0.05, 0.04), b.mat, b.x, b.y, 0.08);
    solids.push(s);
    design.add(s);
    wireLayer.add(frameLines(b.w, b.h, lineLayer, b.x, b.y, 0));
  }

  const badge = new THREE.Group();
  badge.add(mesh(keep(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 48)).rotateX(Math.PI / 2), m.accent));
  badge.add(mesh(keep(new THREE.TorusGeometry(0.44, 0.045, 16, 64)), m.paper));
  const checkPath = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.17, 0.01, 0), new THREE.Vector3(-0.05, -0.12, 0), new THREE.Vector3(0.2, 0.15, 0)]);
  badge.add(mesh(keep(new THREE.TubeGeometry(checkPath, 32, 0.05, 12)), m.paper, 0, 0, 0.07));
  badge.position.set(1.95, 1.22, 0.45);
  site.add(badge);

  await idle();
  /* ---------- 3. Final build: code layer and 3D assets ---------- */
  const code = new THREE.Group();
  site.add(code);
  code.add(mesh(rbox(4.2, 2.7, 0.06, 0.08), m.graphite));
  const codeLines: THREE.Mesh[] = [];
  const widths = [1.6, 2.4, 1.1, 2.0, 2.8, 1.4, 0.9, 2.2, 1.7, 2.6, 1.2];
  const indents = [0, 0.25, 0.5, 0.5, 0.25, 0.5, 0.75, 0.5, 0.25, 0.25, 0];
  widths.forEach((w, i) => {
    const g = rbox(w, 0.07, 0.03, 0.03);
    g.translate(-w / 2, 0, 0); // types in from the right
    const o = mesh(g, i % 3 === 0 ? m.accent : i % 3 === 1 ? m.soft : m.label, 1.85 - indents[i], 1.05 - i * 0.205, 0.05);
    codeLines.push(o);
    code.add(o);
  });

  const assets: THREE.Mesh[] = [
    mesh(rbox(0.5, 0.5, 0.5, 0.12), m.accent),
    mesh(keep(new THREE.SphereGeometry(0.3, 48, 32)), m.paper),
    mesh(keep(new THREE.TorusKnotGeometry(0.21, 0.07, 160, 18)), m.accent),
    mesh(keep(new THREE.IcosahedronGeometry(0.34, 0)), m.gem),
    mesh(keep(new THREE.TorusGeometry(0.25, 0.09, 24, 48)), m.paper),
  ];
  assets.forEach((a) => world.add(a));
  const burst = mesh(keep(new THREE.TorusGeometry(2.6, 0.012, 12, 160)), burstMat);
  world.add(burst);

  let wide = true;
  const resize = (w: number, h: number) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    wide = camera.aspect > 1;
    camera.position.z = wide ? 11 : camera.aspect > 0.7 ? 14 : 19;
    camera.updateProjectionMatrix();
  };

  const update = (p: number, t: number, px: number, py: number, enter = 1, side = 1) => {
    const float = Math.sin(t * 0.9) * 0.06;
    // Leave room for the text: to the left on wide screens, up on narrow ones.
    // side: 1 keeps the scene left of right-aligned (Persian) text, -1 mirrors it for English.
    world.position.set(wide ? -1.6 * side : 0, wide ? 0 : 1.3, 0);

    /* Step 1 */
    // The card arrives while the panel expands, so it is in place when the section pins.
    const cIn = easeOut(clamp(enter * 0.85 + seg(p, 0, 0.05) * 0.15));
    const send = easeInOut(seg(p, 0.24, 0.34));
    card.visible = send < 0.995;
    card.position.set(lerp(0, 3.4, send), lerp(-2.4, 0, cIn) + send * 1.9 + float, lerp(-1.5, 0, cIn) - send * 6);
    card.rotation.set(lerp(0.6, 0.12, cIn) + send * 0.5, lerp(-0.9, -0.3, cIn) + send * 1.5, -send * 0.7);
    card.scale.setScalar((0.6 + 0.4 * cIn) * (1 - 0.8 * send));
    fills.forEach((f, i) => (f.scale.x = tiny(easeOut(seg(p, 0.08 + i * 0.035, 0.13 + i * 0.035)))));
    typed.forEach((o, i) => (o.scale.x = tiny(easeOut(seg(p, 0.18 + i * 0.015, 0.21 + i * 0.015)))));
    const press = seg(p, 0.215, 0.24);
    button.position.z = 0.08 - 0.05 * Math.sin(press * Math.PI);
    const pg = seg(p, 0.31, 0.42);
    ping.visible = pg > 0 && pg < 1;
    ping.position.set(3.4, 1.9, -6);
    ping.scale.setScalar(0.4 + pg * 2.4);
    pingMat.opacity = (1 - pg) * 0.9;

    /* Step 2 */
    const sIn = easeOut(seg(p, 0.3, 0.42));
    site.visible = sIn > 0.001;
    const solidsDone = seg(p, 0.41, 0.56);
    solids.forEach((s, i) => {
      const k = easeOut(seg(p, 0.41 + i * 0.026, 0.47 + i * 0.026));
      s.visible = k > 0.002;
      s.scale.set(tiny(backOut(k)), tiny(backOut(k)), 1);
      s.position.z = 0.08 + (1 - k) * 0.6;
    });
    const bIn = seg(p, 0.55, 0.62);
    const bOut = easeIn(seg(p, 0.69, 0.75));
    badge.visible = bIn > 0 && bOut < 1;
    badge.scale.setScalar(tiny(backOut(bIn) * (1 - bOut)));
    badge.rotation.set(0, (1 - bIn) * Math.PI * 1.5 + Math.sin(t * 1.3) * 0.15, 0);

    /* Step 3 */
    const iso = easeInOut(seg(p, 0.66, 0.78));
    const collapse = easeInOut(seg(p, 0.88, 0.97));
    const explode = iso * (1 - collapse);
    site.position.set(0, lerp(-1.2, 0, sIn) + float + iso * 0.1, lerp(-4, 0, sIn));
    const rx = lerp(lerp(0.35, 0.08, sIn), -0.62, iso);
    const ry = lerp(lerp(0.75, -0.28, sIn), 0.72, iso);
    site.rotation.set(lerp(rx, 0.05, collapse), lerp(ry, -0.18, collapse), lerp(0, 0.1, iso) * (1 - collapse));
    site.scale.setScalar(lerp(0.55, 1, sIn) * lerp(1, 0.86, iso) * (1 + 0.1 * collapse));
    lineDesign.opacity = sIn * (1 - 0.85 * solidsDone);
    wireLayer.visible = explode > 0.005;
    wireLayer.position.z = 0.1 + 1.25 * explode;
    lineLayer.opacity = explode;
    code.visible = iso > 0.005;
    code.position.z = -0.1 - 1.25 * explode;
    codeLines.forEach((o, i) => (o.scale.x = tiny(easeOut(seg(p, 0.72 + i * 0.012, 0.76 + i * 0.012)))));

    const aIn = easeOut(seg(p, 0.8, 0.9));
    assets.forEach((a, i) => {
      a.visible = aIn > 0.002;
      const th = t * 0.45 + (i / assets.length) * Math.PI * 2 + p * 3;
      a.position.set(Math.cos(th) * 2.85, 0.2 + Math.sin(th) * 0.95 + Math.sin(t * 1.4 + i) * 0.12, Math.sin(th) * 1.4);
      a.rotation.set(t * 0.6 + i, t * 0.8 + i * 2, 0);
      a.scale.setScalar(tiny(backOut(aIn)));
    });
    const bu = seg(p, 0.93, 1);
    burst.visible = bu > 0 && bu < 1;
    burst.scale.setScalar(0.6 + bu * 0.9);
    burst.rotation.x = Math.PI / 2.4;
    burstMat.opacity = Math.sin(bu * Math.PI) * 0.8;

    camera.position.x = px * 0.4;
    camera.position.y = 0.4 + py * 0.3;
    camera.lookAt(world.position.x * 0.35, world.position.y * 0.5, 0);
    renderer.render(scene, camera);
  };

  const dispose = () => {
    geos.forEach((g) => g.dispose());
    Object.values(m).forEach((x) => x.dispose());
    [lineDesign, lineLayer, pingMat, burstMat].forEach((x) => x.dispose());
    env?.dispose();
    pmrem?.dispose();
    renderer.dispose();
  };

  // Compile one material's shaders per idle moment: where the browser can't compile in
  // parallel, compiling everything at once would block for a long time.
  const drawn: THREE.Object3D[] = [];
  const shown = new Map<THREE.Object3D, boolean>();
  scene.traverse((o) => {
    shown.set(o, o.visible);
    if ((o as THREE.Mesh).material) drawn.push(o);
  });
  const materials = [...new Set(drawn.map((o) => (o as THREE.Mesh).material as THREE.Material))];
  for (const mat of materials) {
    await idle();
    scene.traverse((o) => (o.visible = (o as THREE.Mesh).material ? (o as THREE.Mesh).material === mat : true));
    renderer.compile(scene, camera);
  }
  shown.forEach((v, o) => (o.visible = v));
  await idle();
  await renderer.compileAsync(scene, camera).catch(() => undefined);

  return { update, resize, dispose };
}
