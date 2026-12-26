import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { circlePath, extents, outlinesFor, planarUV, shapeFromPoints } from "./shapes";
import { escapeWheelShape, extrudeZ, gearShape, latheZ, merge, placed, roundedProfile, screwGeometry, smoothPolygon, sweep, swizzle } from "./primitives";
import { dateLayout, subdialLayout } from "../textures";

/*
  Builds every mesh of the procedural watch from an appearance and a case size.
  Returns plain descriptors ({ geometry, material, position, rotation }) grouped by part, so
  the React layer only has to place them. Units: 1 = 10 mm. Dial faces +Z, 12 o'clock is +Y.

  Z stack (front to back):
    crystal 0.40…0.52 · bezel 0.28…0.43 · hands 0.16…0.23 · dial 0.12
    middle case −0.46…0.28 · plate −0.10…0.04 · wheels ≈ −0.17 · bridges −0.30…−0.21
    balance ≈ −0.24 · rotor ≈ −0.36 · case back −0.60…−0.46
*/

const Z = {
  dial: 0.12,
  caseTop: 0.28,
  bezelTop: 0.43,
  caseBottom: -0.46,
};

function mesh(geometry, material, extra = {}) {
  return { geometry, material, ...extra };
}

export function buildWatch(appearance, { sizeMm = 40, closed = false } = {}) {
  const a = appearance;
  const D = Math.min(Math.max(sizeMm, 26), 50) / 10;
  const R = D / 2;
  const round = a.shape === "round";
  const insertBezel = ["diver", "gmt", "tachymeter"].includes(a.bezel);
  const rd = round ? R * (insertBezel ? 0.74 : a.bezel === "none" ? 0.86 : 0.8) : R * 0.86;
  const outlines = outlinesFor(a.shape, rd);
  const dialOutline = round ? null : outlines.dial ?? null;
  const dialExt = dialOutline ? extents(dialOutline) : { x: rd, y: rd };
  const dialHalf = Math.max(dialExt.x, dialExt.y);
  const caseExt = round ? { x: R, y: R } : extents(outlines.caseOuter);
  const rm = Math.min(dialExt.x, dialExt.y, round ? R * 0.84 : Infinity) * 0.97; // movement radius
  const strapWidth = round ? D * 0.5 : Math.min(outlines.lugSpan * 2 * 0.92, caseExt.x * 1.7);

  const dims = { D, R, rd, rm, dialHalf, dialOutline, caseExt, strapWidth, round, closed };
  const parts = {
    crystal: buildCrystal(a, dims, outlines),
    bezel: buildBezel(a, dims, outlines),
    dial: buildDial(a, dims),
    hands: buildHands(a, dims),
    case: buildCase(a, dims, outlines),
    crown: buildCrown(a, dims),
    movement: buildMovement(a, dims),
    gearTrain: buildGearTrain(dims),
    balance: buildBalance(dims),
    caseBack: buildCaseBack(a, dims, outlines),
    strap: buildStrap(a, dims),
  };
  return { dims, parts };
}

/* ---------------------------------------------------------------- crystal */

function buildCrystal(a, { R, rd, dialOutline, round }) {
  if (round || !dialOutline) {
    const edge = a.bezel === "none" ? rd * 1.02 : rd * 1.04;
    const h = 0.085;
    const sphereR = (edge * edge + h * h) / (2 * h);
    const theta = Math.asin(Math.min(1, edge / sphereR));
    const g = new THREE.SphereGeometry(sphereR, 96, 10, 0, Math.PI * 2, 0, theta);
    g.rotateX(Math.PI / 2);
    g.translate(0, 0, Z.bezelTop + 0.09 - sphereR);
    return [mesh(g, "crystal", { renderOrder: 10 })];
  }
  const outline = dialOutline.map((p) => p.clone().multiplyScalar(1.04));
  const g = extrudeZ(shapeFromPoints(outline), 0.05, Z.bezelTop - 0.03, { bevel: 0.018 });
  return [mesh(g, "crystal", { renderOrder: 10 })];
}

/* ---------------------------------------------------------------- bezel */

function buildBezel(a, { R, rd, round, closed }, outlines) {
  const out = [];
  if (a.shape === "octagon") {
    const shape = shapeFromPoints(outlines.bezelOuter, [circlePath(rd * 1.03, 96, false)]);
    out.push(mesh(extrudeZ(shape, 0.13, Z.caseTop, { bevel: 0.035, bevelSegments: 3 }), "accent"));
    // Eight hexagonal screws at the corners.
    const screw = new THREE.CylinderGeometry(rd * 0.07, rd * 0.07, 0.03, 6);
    screw.rotateX(Math.PI / 2);
    const screws = [];
    for (let i = 0; i < 8; i++) {
      const t = Math.PI / 8 + (i / 8) * Math.PI * 2;
      const rr = rd * 1.13;
      screws.push(placed(screw.clone(), { position: [Math.cos(t) * rr, Math.sin(t) * rr, Z.caseTop + 0.135], rotation: [0, 0, t] }));
    }
    out.push(mesh(merge(screws), "brushed"));
    return out;
  }
  if (!round) {
    const shape = shapeFromPoints(outlines.bezelOuter, [new THREE.Path(outlines.bezelInner.slice().reverse())]);
    out.push(mesh(extrudeZ(shape, 0.12, Z.caseTop, { bevel: 0.03, bevelSegments: 3 }), "accent"));
    return out;
  }

  const rIn = a.bezel === "none" ? rd * 1.02 : rd * 1.04;
  if (a.bezel === "fluted") {
    out.push(mesh(flutedBezel(rIn, R * 0.99, Z.caseTop + 0.005, Z.bezelTop - 0.01, closed ? 80 : 64, closed), "accent"));
    return out;
  }

  const top = a.bezel === "none" ? Z.caseTop + 0.07 : Z.bezelTop;
  const outer = a.bezel === "none" ? R * 0.96 : R * 1.0;
  const profile = [
    [rIn, Z.caseTop],
    [outer, Z.caseTop],
    [outer * 1.004, Z.caseTop + 0.05],
    [outer * 0.992, top - 0.035],
    [outer * 0.955, top],
    [rIn + 0.03, top],
    [rIn, top - 0.02],
    [rIn, Z.caseTop],
  ];
  out.push(mesh(latheZ(profile, 160), insertBezel(a) ? "brushed" : "accent"));

  if (insertBezel(a)) {
    const r0 = rIn + 0.05;
    const r1 = R * 0.95;
    const g = new THREE.RingGeometry(r0, r1, 160, 1);
    planarUV(g, r1);
    g.translate(0, 0, top + 0.002);
    out.push(mesh(g, "insert", { insert: { r0, r1 } }));
  }
  if (a.bezel === "screwed") {
    const screws = [];
    const head = screwGeometry(R * 0.045, 0.03);
    const slot = new THREE.BoxGeometry(R * 0.08, R * 0.012, 0.012);
    for (let i = 0; i < 6; i++) {
      const t = Math.PI / 2 + (i / 6) * Math.PI * 2;
      const rr = (rIn + outer) / 2;
      const pos = [Math.cos(t) * rr, Math.sin(t) * rr, top - 0.01];
      screws.push(placed(head.clone(), { position: pos }));
    }
    out.push(mesh(merge(screws), "polished"));
    const slots = [];
    for (let i = 0; i < 6; i++) {
      const t = Math.PI / 2 + (i / 6) * Math.PI * 2;
      const rr = (rIn + outer) / 2;
      slots.push(placed(slot.clone(), { position: [Math.cos(t) * rr, Math.sin(t) * rr, top + 0.022], rotation: [0, 0, t + 0.5] }));
    }
    out.push(mesh(merge(slots), "gasket"));
  }
  return out;
}

const insertBezel = (a) => ["diver", "gmt", "tachymeter"].includes(a.bezel);

// A conical ring with radial V-flutes that fade out at the inner and outer edges.
// `crisp`: flutes that run off the outer edge as they do on metal, for photographs.
function flutedBezel(rIn, rOut, z0, zTop, flutes, crisp = false) {
  const per = 8;
  const segA = flutes * per;
  const segR = 10;
  const zOuter = z0 + (zTop - z0) * 0.42;
  const amp = (rOut - rIn) * (crisp ? 0.2 : 0.11);
  const surface = (u) => zTop - (zTop - zOuter) * u ** 1.5;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let i = 0; i <= segA; i++) {
    const t = (i / segA) * Math.PI * 2;
    const phase = (i % per) / per;
    const ridge = 1 - Math.abs(2 * phase - 1);
    for (let j = 0; j <= segR; j++) {
      const u = j / segR;
      const r = rIn + (rOut - rIn) * u;
      const fade = crisp ? Math.min(1, u / 0.25) ** 0.7 : Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.5;
      const z = crisp && j === segR ? zOuter - amp * 0.6 : surface(u) + amp * (ridge - 0.5) * fade;
      positions.push(Math.cos(t) * r, Math.sin(t) * r, z);
      uvs.push(i / segA, u);
    }
  }
  for (let i = 0; i < segA; i++) {
    for (let j = 0; j < segR; j++) {
      const a = i * (segR + 1) + j;
      const b = (i + 1) * (segR + 1) + j;
      indices.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const top = new THREE.BufferGeometry();
  top.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  top.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  top.setIndex(indices);
  top.computeVertexNormals();
  const walls = latheZ(
    [
      [rIn, zTop],
      [rIn, z0],
      [rOut, z0],
      [rOut * 1.003, z0 + 0.03],
      [rOut, surface(1) - 0.005],
    ],
    segA,
  );
  return merge([top, walls]);
}

/* ---------------------------------------------------------------- dial */

function buildDial(a, { rd, dialOutline, dialHalf }) {
  const out = [];
  const base = dialOutline ? new THREE.ShapeGeometry(shapeFromPoints(dialOutline), 24) : new THREE.CircleGeometry(rd, 128);
  planarUV(base, dialHalf);
  base.translate(0, 0, Z.dial);
  out.push(mesh(base, "dial", { dial: { half: dialHalf } }));

  // Applied indices.
  const ray = (t) => {
    if (!dialOutline) return rd;
    const d = new THREE.Vector2(Math.cos(t), Math.sin(t));
    let best = rd;
    for (let i = 0; i < dialOutline.length; i++) {
      const p = dialOutline[i];
      const q = dialOutline[(i + 1) % dialOutline.length];
      const e = new THREE.Vector2().subVectors(q, p);
      const den = d.x * e.y - d.y * e.x;
      if (Math.abs(den) < 1e-9) continue;
      const tt = (p.x * e.y - p.y * e.x) / den;
      const u = (p.x * d.y - p.y * d.x) / den;
      if (tt > 0 && u >= 0 && u <= 1) best = Math.min(best === rd ? Infinity : best, tt);
    }
    return Number.isFinite(best) ? best : rd;
  };
  const subs = subdialLayout(a, rd);
  const covered = new Set(subs.map((s) => s.at));
  const dateWin = dateLayout(a, rd, dialOutline);
  if (dateWin && dateWin.angle === 0) covered.add(3);

  const metal = [];
  const lume = [];
  const z = Z.dial + 0.001;
  for (let h = 0; h < 12; h++) {
    const hour = h === 0 ? 12 : h;
    if (covered.has(hour)) continue;
    const t = Math.PI / 2 - (h / 12) * Math.PI * 2;
    const d = ray(t);
    const rot = [0, 0, t - Math.PI / 2];
    if (a.indices === "dot") {
      if (hour === 12) {
        const tri = new THREE.Shape([new THREE.Vector2(0, -0.11 * rd), new THREE.Vector2(-0.075 * rd, 0.05 * rd), new THREE.Vector2(0.075 * rd, 0.05 * rd)]);
        const rr = d * 0.82;
        metal.push(placed(extrudeZ(tri, 0.025, z, { bevel: 0.006 }), { position: [Math.cos(t) * rr, Math.sin(t) * rr, 0], rotation: rot }));
        const triL = new THREE.Shape([new THREE.Vector2(0, -0.08 * rd), new THREE.Vector2(-0.05 * rd, 0.035 * rd), new THREE.Vector2(0.05 * rd, 0.035 * rd)]);
        lume.push(placed(extrudeZ(triL, 0.008, z + 0.024), { position: [Math.cos(t) * rr, Math.sin(t) * rr, 0], rotation: rot }));
      } else if (hour % 3 === 0) {
        const rr = d * 0.83;
        metal.push(placed(new RoundedBoxGeometry(0.06 * rd, 0.17 * rd, 0.025, 2, 0.006), { position: [Math.cos(t) * rr, Math.sin(t) * rr, z + 0.0125], rotation: rot }));
        lume.push(placed(new THREE.BoxGeometry(0.035 * rd, 0.14 * rd, 0.006), { position: [Math.cos(t) * rr, Math.sin(t) * rr, z + 0.027], rotation: rot }));
      } else {
        const rr = d * 0.85;
        const rim = new THREE.CylinderGeometry(0.052 * rd, 0.052 * rd, 0.022, 32);
        rim.rotateX(Math.PI / 2);
        metal.push(placed(rim, { position: [Math.cos(t) * rr, Math.sin(t) * rr, z + 0.011] }));
        const dot = new THREE.CylinderGeometry(0.04 * rd, 0.04 * rd, 0.006, 32);
        dot.rotateX(Math.PI / 2);
        lume.push(placed(dot, { position: [Math.cos(t) * rr, Math.sin(t) * rr, z + 0.024] }));
      }
    } else if (a.indices === "baton" || a.indices === "applied") {
      const len = (a.indices === "applied" ? 0.15 : 0.13) * rd * (hour === 12 ? 1.15 : 1);
      const w = (a.indices === "applied" ? 0.05 : 0.032) * rd;
      const rr = d * 0.85 - len / 2 + 0.06 * rd;
      const count = hour === 12 ? 2 : 1;
      for (let c = 0; c < count; c++) {
        const off = count === 2 ? (c ? 1 : -1) * w * 0.85 : 0;
        const ox = Math.cos(t - Math.PI / 2) * off;
        const oy = Math.sin(t - Math.PI / 2) * off;
        const g =
          a.indices === "applied"
            ? extrudeZ(new THREE.Shape([new THREE.Vector2(-w / 2, -len / 2), new THREE.Vector2(w / 2, -len / 2), new THREE.Vector2(w / 4, len / 2), new THREE.Vector2(-w / 4, len / 2)]), 0.03, z, { bevel: 0.01, bevelSegments: 1 })
            : new RoundedBoxGeometry(w, len, 0.022, 2, 0.005).translate(0, 0, z + 0.011);
        metal.push(placed(g, { position: [Math.cos(t) * rr + ox, Math.sin(t) * rr + oy, 0], rotation: rot }));
      }
    }
  }
  if (metal.length) out.push(mesh(merge(metal), "hand"));
  if (lume.length) out.push(mesh(merge(lume), "lume"));

  // Subdial hubs, so the small hands have something to sit on.
  for (const s of subs) {
    const hub = new THREE.CylinderGeometry(rd * 0.018, rd * 0.018, 0.02, 16);
    hub.rotateX(Math.PI / 2);
    out.push(mesh(placed(hub, { position: [s.x, s.y, Z.dial + 0.01] }), "hand"));
  }
  return out;
}

/* ---------------------------------------------------------------- hands */

function handShape(style, L, W, tail = 0) {
  const s = new THREE.Shape();
  switch (style) {
    case "dauphine":
      s.moveTo(0, -tail);
      s.lineTo(W * 0.5, L * 0.08);
      s.lineTo(0, L);
      s.lineTo(-W * 0.5, L * 0.08);
      break;
    case "sword":
      s.moveTo(-W * 0.32, -tail);
      s.lineTo(W * 0.32, -tail);
      s.lineTo(W * 0.5, L * 0.7);
      s.lineTo(0, L);
      s.lineTo(-W * 0.5, L * 0.7);
      break;
    case "leaf":
      s.moveTo(0, -tail);
      s.quadraticCurveTo(W * 0.75, L * 0.45, 0, L);
      s.quadraticCurveTo(-W * 0.75, L * 0.45, 0, -tail);
      break;
    case "mercedes": {
      s.moveTo(-W * 0.22, -tail);
      s.lineTo(W * 0.22, -tail);
      s.lineTo(W * 0.22, L * 0.56);
      s.absarc(0, L * 0.66, W * 0.62, -Math.PI / 2 + 0.36, Math.PI / 2 - 0.3, false);
      s.lineTo(0, L);
      s.lineTo(-W * 0.26, L * 0.84);
      s.absarc(0, L * 0.66, W * 0.62, Math.PI / 2 + 0.3, (Math.PI * 3) / 2 - 0.36, false);
      s.lineTo(-W * 0.22, L * 0.56);
      // Three windows forming the star.
      for (let i = 0; i < 3; i++) {
        const c = Math.PI / 2 + Math.PI / 3 + (i * Math.PI * 2) / 3;
        const hole = new THREE.Path();
        hole.moveTo(0, L * 0.66);
        hole.absarc(0, L * 0.66, W * 0.46, c - 0.72, c + 0.72, false);
        hole.closePath();
        s.holes.push(hole);
      }
      return s;
    }
    default: // baton
      s.moveTo(-W * 0.5, -tail);
      s.lineTo(W * 0.5, -tail);
      s.lineTo(W * 0.5, L * 0.97);
      s.lineTo(0, L);
      s.lineTo(-W * 0.5, L * 0.97);
  }
  s.closePath();
  return s;
}

function buildHands(a, { rd, round }) {
  const sporty = a.indices === "dot" || a.bezel === "diver";
  const reach = round ? rd : rd * 0.95;
  const depth = 0.012;
  const make = (style, L, W, z, tail = 0) => extrudeZ(handShape(style, L, W, tail), depth, z, { bevel: 0.004, bevelSegments: 1, curveSegments: 12 });
  const hourStyle = a.hands;
  const minuteStyle = a.hands === "mercedes" ? "sword" : a.hands === "baton" ? "baton" : a.hands;

  const hour = [mesh(make(hourStyle, reach * 0.6, rd * (a.hands === "mercedes" ? 0.1 : a.hands === "dauphine" || a.hands === "leaf" ? 0.12 : 0.09), 0.165, rd * 0.06), "hand")];
  const minute = [mesh(make(minuteStyle, reach * 0.9, rd * (a.hands === "dauphine" || a.hands === "leaf" ? 0.09 : 0.07), 0.19, rd * 0.06), "hand")];
  if (sporty && hourStyle !== "dauphine" && hourStyle !== "leaf") {
    const lumeHour = extrudeZ(handShape("baton", reach * 0.36, rd * 0.035), 0.006, 0.165 + depth, {});
    lumeHour.translate(0, reach * 0.12, 0);
    hour.push(mesh(lumeHour, "lume"));
    const lumeMin = extrudeZ(handShape("baton", reach * 0.62, rd * 0.028), 0.006, 0.19 + depth, {});
    lumeMin.translate(0, reach * 0.16, 0);
    minute.push(mesh(lumeMin, "lume"));
  }

  const secondsShape = new THREE.Shape();
  const sw = rd * 0.012;
  secondsShape.moveTo(-sw, -rd * 0.24);
  secondsShape.lineTo(sw, -rd * 0.24);
  secondsShape.lineTo(sw * 0.6, reach * 0.93);
  secondsShape.lineTo(-sw * 0.6, reach * 0.93);
  secondsShape.closePath();
  const second = [mesh(extrudeZ(secondsShape, 0.008, 0.215, {}), a.subdials ? "hand" : "handAccent")];
  const cw = new THREE.CircleGeometry(rd * 0.04, 24);
  cw.translate(0, -rd * 0.2, 0.224);
  second.push(mesh(cw, a.subdials ? "hand" : "handAccent"));
  if (sporty && !a.subdials) {
    const lumeDot = new THREE.CylinderGeometry(rd * 0.032, rd * 0.032, 0.008, 24);
    lumeDot.rotateX(Math.PI / 2);
    lumeDot.translate(0, reach * 0.7, 0.222);
    second.push(mesh(lumeDot, "lume"));
  }
  const hub = new THREE.CylinderGeometry(rd * 0.035, rd * 0.035, 0.07, 32);
  hub.rotateX(Math.PI / 2);
  hub.translate(0, 0, 0.195);

  let gmt = null;
  if (a.bezel === "gmt") {
    const s = new THREE.Shape();
    const w = rd * 0.012;
    s.moveTo(-w, 0);
    s.lineTo(w, 0);
    s.lineTo(w, reach * 0.76);
    s.lineTo(rd * 0.06, reach * 0.76);
    s.lineTo(0, reach * 0.92);
    s.lineTo(-rd * 0.06, reach * 0.76);
    s.lineTo(-w, reach * 0.76);
    s.closePath();
    gmt = [mesh(extrudeZ(s, 0.01, 0.178, {}), "gmtHand")];
  }

  // Small hands for subdials (the one at nine is a running seconds).
  const subs = subdialLayout(a, rd).map((s) => {
    const g = extrudeZ(handShape("baton", s.r * 0.82, rd * 0.022, s.r * 0.15), 0.006, Z.dial + 0.02, {});
    return { ...s, meshes: [mesh(g, "hand")] };
  });

  return { hour, minute, second, gmt, hub: [mesh(hub, "hand")], subs };
}

/* ---------------------------------------------------------------- case */

function buildCase(a, { R, rd, round, caseExt, strapWidth }, outlines) {
  const out = [];
  if (round) {
    const rIn = a.bezel === "none" ? rd * 1.02 : rd * 1.04;
    const profile = [
      [R * 0.9, Z.caseBottom],
      [R * 0.975, Z.caseBottom],
      [R * 0.998, Z.caseBottom + 0.07],
      [R * 1.006, -0.1],
      [R * 1.0, Z.caseTop - 0.07],
      [R * 0.988, Z.caseTop],
      [rIn + 0.02, Z.caseTop],
      [rd * 1.005, Z.dial + 0.04],
      [rd * 1.0, Z.dial - 0.01],
      [rd * 1.0, -0.2],
      [R * 0.9, -0.2],
      [R * 0.9, Z.caseBottom],
    ];
    out.push(mesh(latheZ(profile, 160), "brushed"));

    // Lugs: profile in the YZ plane, extruded across X.
    const lugW = Math.max(0.2, R * 0.13);
    const tip = R * 1.24;
    const s = new THREE.Shape();
    s.moveTo(R * 0.7, Z.caseTop - 0.04);
    s.bezierCurveTo(R * 0.95, Z.caseTop - 0.02, tip - 0.25, 0.08, tip, -0.04);
    s.lineTo(tip + 0.02, -0.2);
    s.bezierCurveTo(tip - 0.1, -0.3, R * 1.0, -0.36, R * 0.7, Z.caseBottom + 0.06);
    s.closePath();
    // Smooth along the curve, crisp at the edges.
    const lug = toCreasedNormals(swizzle(extrudeZ(s, lugW, -lugW / 2, { bevel: 0.03, bevelSegments: 3, curveSegments: 16 }), (x, y, z) => [z, x, y]), 0.42);
    const xOff = strapWidth / 2 + lugW / 2;
    const lugs = [];
    for (const sx of [-1, 1]) {
      for (const sy of [1, -1]) {
        const g = lug.clone();
        g.translate(sx * xOff, 0, 0);
        if (sy < 0) g.rotateZ(Math.PI);
        lugs.push(g);
      }
    }
    out.push(mesh(merge(lugs), "polished"));

    if (a.crownGuards) {
      const guard = new THREE.Shape();
      guard.moveTo(0, -0.1);
      guard.quadraticCurveTo(0.3, -0.06, 0.32, 0.06);
      guard.lineTo(0, 0.06);
      guard.closePath();
      const gg = extrudeZ(guard, 0.12, -0.06, { bevel: 0.02 });
      swizzle(gg, (x, y, z) => [x + R * 0.94, z, y - 0.08]);
      flipWinding(gg);
      gg.computeVertexNormals();
      const guards = [placed(gg.clone(), { position: [0, R * 0.2, 0] }), placed(gg.clone(), { position: [0, -R * 0.2, 0] })];
      out.push(mesh(merge(guards), "brushed"));
    }
    return out;
  }

  // Shaped cases, in two layers: below the dial a ring around the round movement, and above it a
  // ring that opens to the full outline of the dial, so markers and date are never covered.
  const metal = a.case === "carbon" ? "polished" : "brushed";
  const holeR = Math.min(caseExt.x, caseExt.y) * 0.62;
  const seat = Z.dial - 0.03;
  const lower = shapeFromPoints(outlines.caseOuter, [circlePath(holeR, 96, false)]);
  const upper = shapeFromPoints(outlines.caseOuter, [outlines.dial ? new THREE.Path(outlines.dial.slice().reverse()) : circlePath(rd * 1.02, 96, false)]);
  // The layers overlap a little so their bevels meet without a gap.
  out.push(mesh(merge([extrudeZ(lower, seat - Z.caseBottom, Z.caseBottom, { bevel: 0.05, bevelSegments: 4 }), extrudeZ(upper, Z.caseTop - seat + 0.05, seat - 0.05, { bevel: 0.05, bevelSegments: 4 })]), metal));
  // Filler under the dial so the case reads as solid from the front.
  const filler = new THREE.ShapeGeometry(shapeFromPoints(outlines.caseOuter.map((p) => p.clone().multiplyScalar(0.96))), 12);
  filler.translate(0, 0, Z.dial - 0.02);
  out.push(mesh(filler, "gasket"));
  return out;
}

/* ---------------------------------------------------------------- crown */

function buildCrown(a, { D, R, caseExt, round }) {
  const rc = D * 0.075;
  const len = D * 0.05;
  const teeth = 28;
  const s = new THREE.Shape();
  for (let i = 0; i < teeth * 2; i++) {
    const t = (i / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 ? rc * 0.93 : rc;
    const x = Math.cos(t) * r;
    const y = Math.sin(t) * r;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  s.closePath();
  const crown = extrudeZ(s, len, 0, { bevel: rc * 0.18, bevelSegments: 3, curveSegments: 4 });
  const x0 = (round ? R * 1.0 : caseExt.x) + 0.07;
  swizzle(crown, (x, y, z) => [z + x0, x, y - 0.06]);
  const tube = new THREE.CylinderGeometry(rc * 0.42, rc * 0.42, 0.12, 24);
  tube.rotateZ(Math.PI / 2);
  tube.translate(x0 - 0.04, 0, -0.06);
  const cap = new THREE.CircleGeometry(rc * 0.7, 32);
  cap.rotateY(Math.PI / 2);
  cap.translate(x0 + len + 0.002, 0, -0.06);
  return [mesh(crown, "accent"), mesh(tube, "brushed"), mesh(cap, "polished")];
}

/* ---------------------------------------------------------------- movement */

export const WHEELS = [
  { key: "barrel", x: -0.34, y: 0.3, r: 0.33, teeth: 80, speed: 0.04 },
  { key: "centre", x: 0, y: 0, r: 0.25, teeth: 64, speed: 0.12 },
  { key: "third", x: 0.36, y: 0.14, r: 0.19, teeth: 60, speed: 0.4 },
  { key: "fourth", x: 0.34, y: -0.28, r: 0.17, teeth: 56, speed: 1.05 },
  { key: "escape", x: 0.06, y: -0.52, r: 0.12, escape: true, speed: 2.4 },
];
export const BALANCE_POS = { x: -0.32, y: -0.42, r: 0.26 };

function buildMovement(a, { rm }) {
  const out = [];
  const plate = new THREE.CylinderGeometry(rm, rm, 0.13, 128);
  plate.rotateX(Math.PI / 2);
  plate.translate(0, 0, -0.035);
  // Flat faces get planar UVs so the perlage reads.
  planarUV(plate, rm);
  out.push(mesh(plate, "plate"));

  const S = (pts) => smoothPolygon(pts.map(([x, y]) => [x * rm, y * rm]), 2);
  const bridges = [
    // Barrel bridge
    S([[-0.82, 0.2], [-0.7, 0.62], [-0.3, 0.8], [0.12, 0.62], [0.16, 0.28], [-0.08, 0.06], [-0.5, -0.02]]),
    // Train bridge
    S([[0.06, 0.08], [0.32, 0.36], [0.62, 0.3], [0.7, -0.08], [0.56, -0.46], [0.3, -0.62], [0.12, -0.5], [0.4, -0.22], [0.44, 0.08], [0.24, 0.16]]),
    // Balance cock
    S([[-0.86, -0.44], [-0.62, -0.18], [-0.3, -0.34], [-0.22, -0.48], [-0.52, -0.66]]),
  ];
  const bz = -0.3;
  out.push(mesh(merge(bridges.map((p) => planarUV(extrudeZ(shapeFromPoints(p), 0.08, bz, { bevel: 0.015, bevelSegments: 2, curveSegments: 6 }), rm))), "bridge"));

  // Jewels and blued screws on the bridges.
  const jewel = new THREE.CylinderGeometry(rm * 0.028, rm * 0.028, 0.012, 20);
  jewel.rotateX(Math.PI / 2);
  const chaton = new THREE.CylinderGeometry(rm * 0.045, rm * 0.045, 0.008, 24);
  chaton.rotateX(Math.PI / 2);
  const jewels = [];
  const chatons = [];
  const jewelSpots = [[0, 0], [0.36, 0.14], [0.34, -0.28], [0.06, -0.52], [-0.34, 0.3], [BALANCE_POS.x, BALANCE_POS.y]];
  for (const [x, y] of jewelSpots) {
    jewels.push(placed(jewel.clone(), { position: [x * rm, y * rm, bz - 0.004] }));
    chatons.push(placed(chaton.clone(), { position: [x * rm, y * rm, bz - 0.001] }));
  }
  out.push(mesh(merge(jewels), "ruby"));
  out.push(mesh(merge(chatons), "gilt"));

  const screw = screwGeometry(rm * 0.035, 0.016);
  screw.rotateX(Math.PI);
  const screws = [[-0.7, 0.5], [-0.1, 0.62], [-0.55, 0.08], [0.58, 0.18], [0.55, -0.42], [0.2, -0.56], [-0.72, -0.4]].map(([x, y]) =>
    placed(screw.clone(), { position: [x * rm, y * rm, bz - 0.002] }),
  );
  out.push(mesh(merge(screws), "blued"));

  // Automatic rotor on the back.
  if (a.rotor !== false) {
    const rotor = new THREE.Shape();
    rotor.moveTo(rm * 0.12, 0);
    rotor.absarc(0, 0, rm * 0.96, 0, Math.PI, false);
    rotor.lineTo(-rm * 0.12, 0);
    rotor.absarc(0, 0, rm * 0.12, Math.PI, 0, true);
    const rg = planarUV(extrudeZ(rotor, 0.035, -0.4, { bevel: 0.01, curveSegments: 48 }), rm);
    const weight = new THREE.Shape();
    weight.absarc(0, 0, rm * 0.96, 0.05, Math.PI - 0.05, false);
    weight.absarc(0, 0, rm * 0.78, Math.PI - 0.05, 0.05, true);
    const wg = extrudeZ(weight, 0.05, -0.415, { bevel: 0.01, curveSegments: 48 });
    out.push(mesh(rg, "bridge", { rotor: true }));
    out.push(mesh(wg, "gilt", { rotor: true }));
  }
  return out;
}

function buildGearTrain({ rm }) {
  return WHEELS.map((w) => {
    const r = w.r * rm;
    const shape = w.escape ? escapeWheelShape(r) : gearShape({ teeth: w.teeth, outer: r, root: r * 0.95, spokes: 4, hub: r * 0.22, rim: r * 0.12 });
    const g = extrudeZ(shape, 0.025, -0.19, { curveSegments: 4 });
    const pinion = new THREE.CylinderGeometry(r * 0.13, r * 0.13, 0.16, 12);
    pinion.rotateX(Math.PI / 2);
    pinion.translate(0, 0, -0.14);
    return { ...w, position: [w.x * rm, w.y * rm, 0], meshes: [mesh(g, w.escape ? "steelPart" : "gilt"), mesh(pinion, "steelPart")] };
  });
}

function buildBalance({ rm }) {
  const r = BALANCE_POS.r * rm;
  const rim = new THREE.Shape();
  rim.absarc(0, 0, r, 0, Math.PI * 2, false);
  const inner = new THREE.Path();
  inner.absarc(0, 0, r * 0.84, 0, Math.PI * 2, true);
  rim.holes.push(inner);
  const meshes = [mesh(extrudeZ(rim, 0.03, -0.25, { curveSegments: 64 }), "gilt")];
  const arms = [];
  for (let i = 0; i < 2; i++) {
    arms.push(placed(new THREE.BoxGeometry(r * 1.7, r * 0.1, 0.018), { position: [0, 0, -0.24], rotation: [0, 0, (i * Math.PI) / 2] }));
  }
  meshes.push(mesh(merge(arms), "gilt"));
  const screws = [];
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const s = new THREE.SphereGeometry(r * 0.06, 10, 8);
    screws.push(placed(s, { position: [Math.cos(t) * r, Math.sin(t) * r, -0.235] }));
  }
  meshes.push(mesh(merge(screws), "gilt"));
  // Hairspring: an Archimedean spiral.
  const pts = [];
  const turns = 10;
  for (let i = 0; i <= turns * 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const rr = r * (0.1 + 0.62 * (i / (turns * 48)));
    pts.push(new THREE.Vector3(Math.cos(t) * rr, Math.sin(t) * rr, -0.215));
  }
  const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 48, r * 0.012, 4, false);
  meshes.push(mesh(spring, "blued"));
  const staff = new THREE.CylinderGeometry(r * 0.05, r * 0.05, 0.16, 12);
  staff.rotateX(Math.PI / 2);
  staff.translate(0, 0, -0.23);
  meshes.push(mesh(staff, "steelPart"));
  return [{ position: [BALANCE_POS.x * rm, BALANCE_POS.y * rm, 0], meshes }];
}

/* ---------------------------------------------------------------- case back */

function buildCaseBack(a, { R, rm, round, caseExt }, outlines) {
  const out = [];
  const zb = Z.caseBottom - 0.13;
  if (round) {
    // Counter-clockwise in (r, z), like the case, so the faces point outward.
    const profile = [
      [rm * 0.96, zb],
      [R * 0.9, zb],
      [R * 0.95, zb + 0.06],
      [R * 0.94, zb + 0.13],
      [rm * 0.92, zb + 0.13],
      [rm * 0.92, zb + 0.03],
      [rm * 0.96, zb],
    ];
    out.push(mesh(latheZ(profile, 128), "polished"));
  } else {
    const shape = shapeFromPoints(outlines.caseOuter.map((p) => p.clone().multiplyScalar(0.93)), [circlePath(rm * 0.92, 96, false)]);
    out.push(mesh(extrudeZ(shape, 0.12, zb, { bevel: 0.03 }), "brushed"));
  }
  const screws = [];
  const screw = screwGeometry(Math.max(0.035, R * 0.028), 0.02);
  screw.rotateX(Math.PI);
  const n = round ? 6 : 4;
  const ring = round ? R * 0.845 : Math.min(caseExt.x, caseExt.y) * 0.84;
  for (let i = 0; i < n; i++) {
    const t = Math.PI / n + (i / n) * Math.PI * 2;
    screws.push(placed(screw.clone(), { position: [Math.cos(t) * ring, Math.sin(t) * ring, zb] }));
  }
  out.push(mesh(merge(screws), "polished"));
  const glass = new THREE.CircleGeometry(rm * 0.93, 96);
  glass.rotateY(Math.PI);
  glass.translate(0, 0, zb + 0.02);
  out.push(mesh(glass, "crystal", { renderOrder: 10 }));
  return out;
}

/* ---------------------------------------------------------------- strap */

/*
  Each half follows an arc that bends under the wrist. It starts between the lugs, just off
  the case, with a slight downward tilt. Straps are one swept profile; bracelets are short
  swept link segments with crowned tops, so the metal catches soft gradients, not flat facets.
*/
// The strap follows a wrist of radius Rw (3.1 units = 31 mm, slightly smaller for small cases).
function strapPath(y0, z0, width, length, Rw = 3.1, phi0 = 0.32) {
  return (s) => {
    const phi = phi0 + s / Rw;
    const y = y0 + Rw * (Math.sin(phi) - Math.sin(phi0));
    const z = z0 - Rw * (Math.cos(phi0) - Math.cos(phi));
    const t = new THREE.Vector3(0, Math.cos(phi), -Math.sin(phi));
    const taper = 1 - 0.2 * Math.min(1, Math.max(0, s) / (length * 0.7));
    return { p: new THREE.Vector3(0, y, z), t, b: new THREE.Vector3(1, 0, 0), width: width * taper, phi, s, v: (s / length) * 6 };
  };
}

function strapFrames(y0, z0, width, length, steps, Rw, phi0) {
  const at = strapPath(y0, z0, width, length, Rw, phi0);
  return Array.from({ length: steps + 1 }, (_, i) => at((i / steps) * length));
}

// Cross-section of a bracelet link: flat side against the wrist, elliptical crowned face.
// The sweep's +w points toward the wrist, so the crown is built on −w (order kept counter-clockwise).
function linkProfile(crown, segments = 12) {
  const shoulder = 0.5 - crown;
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const th = (i / segments) * Math.PI;
    pts.push([0.5 * Math.cos(th), shoulder + crown * Math.sin(th)]);
  }
  pts.push([-0.5, -0.38], [-0.47, -0.5], [0.47, -0.5], [0.5, -0.38]);
  return pts.map(([u, w]) => [u, -w]).reverse();
}

function linkSegment(at, s0, s1, offset, widthFactor, thickness, profile, steps = 4) {
  const frames = [];
  for (let i = 0; i <= steps; i++) {
    const f = at(s0 + ((s1 - s0) * i) / steps);
    const p = f.p.clone().addScaledVector(f.b, offset * f.width);
    frames.push({ ...f, p, width: f.width * widthFactor, thickness });
  }
  return sweep(frames, profile);
}

function buildStrap(a, { R, round, caseExt, strapWidth, closed }) {
  const y0 = round ? R * 1.015 : caseExt.y - 0.14;
  const z0 = -0.12;
  // Small cases sit on smaller wrists: shorten and tighten the strap below 40 mm, never above.
  const k = Math.min(1, Math.max(0.82, R / 2));
  const Rw = 3.1 * k;
  // On screen the two halves stop behind the watch, out of sight. For photographs they are fastened:
  // the arc starts steeper, so that both ends arrive at the back together and meet square.
  const phi0 = closed ? Math.asin(Math.min(0.9, y0 / Rw)) : undefined;
  const length = closed ? Rw * (Math.PI - phi0) : 6.4 * k;
  const halves = { top: [], bottom: [] };
  const mirror = (g, material, extra) => {
    halves.top.push(mesh(g, material, extra));
    const gb = g.clone();
    gb.scale(1, -1, 1);
    flipWinding(gb);
    halves.bottom.push(mesh(gb, material, extra));
  };

  if (["leather", "rubber", "fabric"].includes(a.strap)) {
    const thick = a.strap === "fabric" ? 0.08 : 0.13;
    const frames = strapFrames(y0, z0, strapWidth * 0.98, length, 80, Rw, phi0).map((f, i) => ({ ...f, thickness: thick * (i < 8 ? 1.28 - i * 0.035 : 1) }));
    mirror(sweep(frames, roundedProfile()), "strap");
    // A keeper on the buckle side only.
    const keeper = new RoundedBoxGeometry(strapWidth * 0.86, 0.12, 0.2, 2, 0.04);
    const f = frames[50];
    halves.bottom.push(mesh(placed(keeper, { position: [0, -f.p.y, f.p.z], rotation: [f.phi, 0, 0] }), "strap"));
    return halves;
  }

  // Bracelets. Per row: [offset across, width, material, length factor, phase].
  const rows = {
    oyster: [[-0.335, 0.31, "brushed", 1], [0.335, 0.31, "brushed", 1], [0, 0.34, "center", 1]],
    jubilee: [[-0.37, 0.24, "brushed", 1], [0.37, 0.24, "brushed", 1], [-0.125, 0.2, "center", 0.5, 0], [0.125, 0.2, "center", 0.5, 0], [0, 0.18, "center", 0.5, 0.25], [-0.125, 0.2, "center", 0.5, 0.5], [0.125, 0.2, "center", 0.5, 0.5], [0, 0.18, "center", 0.5, 0.75]],
    integrated: [[-0.32, 0.36, "brushed", 1], [0.32, 0.36, "brushed", 1], [0, 0.24, "center", 0.5, 0.25]],
  }[a.strap] ?? [];
  const integrated = a.strap === "integrated";
  const width = strapWidth * (integrated ? 1.1 : 1);
  const linkLen = integrated ? 0.46 : a.strap === "jubilee" ? 0.34 : 0.42;
  const thick = integrated ? 0.17 : 0.15;
  const gap = 0.035;
  const at = strapPath(y0, z0, width, length, Rw, phi0);
  const profiles = { brushed: linkProfile(0.14), center: linkProfile(0.26) };
  const byMat = { brushed: [], center: [] };

  // End link: one solid piece that fills the gap between the lugs.
  const endLen = integrated ? 0.42 : 0.3;
  byMat.brushed.push(linkSegment(at, 0, endLen, 0, 1, thick * 1.08, profiles.brushed, 4));

  const count = Math.floor((length - endLen) / linkLen);
  // The pins and plates under the links, so no daylight shows between them.
  byMat.brushed.push(linkSegment(at, endLen, endLen + count * linkLen, 0, 0.9, thick * 0.4, profiles.brushed, count));
  for (let i = 0; i < count; i++) {
    const base = endLen + gap + i * linkLen;
    for (const [off, w, mat, lf, phase = 0] of rows) {
      const len = linkLen * lf - (a.strap === "jubilee" && mat === "center" ? 0.014 : gap);
      const s0 = base + linkLen * phase;
      if (s0 + len > length) continue;
      byMat[mat].push(linkSegment(at, s0, s0 + len, off, w * 0.97, thick * (mat === "center" ? 1.06 : 1), profiles[mat], lf < 0.6 ? 2 : 4));
    }
  }
  // The folding clasp, half on each side.
  if (closed) byMat.brushed.push(linkSegment(at, length - 0.95, length, 0, 1.04, thick * 1.35, profiles.brushed, 8));
  for (const [mat, list] of Object.entries(byMat)) {
    if (list.length) mirror(merge(list), mat === "center" ? "linkCenter" : "brushed");
  }
  return halves;
}

// Mirroring flips triangle winding; swap two vertices per triangle to restore it. The
// normals are mirrored already, and stay smooth.
function flipWinding(g) {
  if (g.index) {
    const idx = g.index.array;
    for (let i = 0; i < idx.length; i += 3) {
      const t = idx[i + 1];
      idx[i + 1] = idx[i + 2];
      idx[i + 2] = t;
    }
    g.index.needsUpdate = true;
    return;
  }
  const pos = g.attributes.position;
  const nor = g.attributes.normal;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i += 3) {
    for (const attr of [pos, nor, uv]) {
      if (!attr) continue;
      const n = attr.itemSize;
      for (let k = 0; k < n; k++) {
        const t = attr.array[(i + 1) * n + k];
        attr.array[(i + 1) * n + k] = attr.array[(i + 2) * n + k];
        attr.array[(i + 2) * n + k] = t;
      }
    }
  }
}
