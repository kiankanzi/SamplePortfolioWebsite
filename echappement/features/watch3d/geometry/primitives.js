import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Small geometry helpers shared by the watch builders.

// Lathe around Z (three's LatheGeometry turns around Y; profile points are [radius, z]).
export function latheZ(profile, segments = 128) {
  const g = new THREE.LatheGeometry(
    profile.map(([r, z]) => new THREE.Vector2(r, z)),
    segments,
  );
  g.rotateX(Math.PI / 2);
  return g;
}

// Extrude a shape in XY along +Z, then move it so it spans [z0, z0 + depth].
export function extrudeZ(shape, depth, z0 = 0, { bevel = 0, bevelSegments = 2, curveSegments = 24 } = {}) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(1e-4, depth - bevel * 2),
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments,
    curveSegments,
  });
  g.translate(0, 0, z0 + bevel);
  return g;
}

// Re-map vertex axes, e.g. ([x, y, z]) => [z, x, y]. Recomputes normals.
export function swizzle(geometry, fn) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const [x, y, z] = fn(pos.getX(i), pos.getY(i), pos.getZ(i));
    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function merge(geometries) {
  const list = geometries.filter(Boolean).map((g) => (g.index ? g.toNonIndexed() : g));
  for (const g of list) {
    // mergeGeometries needs matching attribute sets.
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    for (const key of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(key)) g.deleteAttribute(key);
  }
  return list.length ? mergeGeometries(list, false) : null;
}

export function placed(geometry, { position = [0, 0, 0], rotation = [0, 0, 0], scale } = {}) {
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3(...position),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
    new THREE.Vector3(...(scale ?? [1, 1, 1])),
  );
  return geometry.applyMatrix4(m);
}

// Spur gear with spoked ("crossed") centre, as watchmakers cut them.
export function gearShape({ teeth, outer, root, spokes = 4, hub, rim }) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [root, a],
      [outer, a + step * 0.18],
      [outer, a + step * 0.42],
      [root, a + step * 0.6],
    ];
    pts.forEach(([r, t], j) => {
      const x = Math.cos(t) * r;
      const y = Math.sin(t) * r;
      i === 0 && j === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
    });
  }
  shape.closePath();
  if (spokes > 0) {
    const inner = root - rim;
    const half = (Math.PI / spokes) * 0.62;
    for (let s = 0; s < spokes; s++) {
      const c = (s / spokes) * Math.PI * 2 + Math.PI / spokes;
      const hole = new THREE.Path();
      const seg = 10;
      for (let k = 0; k <= seg; k++) {
        const t = c - half + (k / seg) * half * 2;
        const x = Math.cos(t) * inner;
        const y = Math.sin(t) * inner;
        k ? hole.lineTo(x, y) : hole.moveTo(x, y);
      }
      const hubHalf = half * 0.7;
      hole.lineTo(Math.cos(c + hubHalf) * hub, Math.sin(c + hubHalf) * hub);
      hole.lineTo(Math.cos(c - hubHalf) * hub, Math.sin(c - hubHalf) * hub);
      hole.closePath();
      shape.holes.push(hole);
    }
  }
  return shape;
}

// Swiss lever escape wheel: club teeth, five spokes.
export function escapeWheelShape(r) {
  const shape = new THREE.Shape();
  const teeth = 15;
  const step = (Math.PI * 2) / teeth;
  const rim = r * 0.78;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const pts = [
      [rim, a],
      [r, a + step * 0.45],
      [r * 0.93, a + step * 0.62],
      [rim, a + step * 0.52],
    ];
    pts.forEach(([rr, t], j) => {
      const x = Math.cos(t) * rr;
      const y = Math.sin(t) * rr;
      i === 0 && j === 0 ? shape.moveTo(x, y) : shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const spokes = 5;
  for (let s = 0; s < spokes; s++) {
    const c = (s / spokes) * Math.PI * 2;
    const hole = new THREE.Path();
    const half = 0.42;
    for (let k = 0; k <= 8; k++) {
      const t = c - half + (k / 8) * half * 2;
      const x = Math.cos(t) * rim * 0.84;
      const y = Math.sin(t) * rim * 0.84;
      k ? hole.lineTo(x, y) : hole.moveTo(x, y);
    }
    hole.lineTo(Math.cos(c + 0.25) * r * 0.22, Math.sin(c + 0.25) * r * 0.22);
    hole.lineTo(Math.cos(c - 0.25) * r * 0.22, Math.sin(c - 0.25) * r * 0.22);
    hole.closePath();
    shape.holes.push(hole);
  }
  return shape;
}

export function smoothPolygon(points, passes = 2, amount = 0.22) {
  let p = points.map(([x, y]) => new THREE.Vector2(x, y));
  for (let pass = 0; pass < passes; pass++) {
    const next = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      next.push(new THREE.Vector2().lerpVectors(a, b, amount), new THREE.Vector2().lerpVectors(a, b, 1 - amount));
    }
    p = next;
  }
  return p;
}

// A screw head with a slot, standing on +Z.
export function screwGeometry(radius, height) {
  const head = new THREE.CylinderGeometry(radius, radius * 1.02, height, 20);
  head.rotateX(Math.PI / 2);
  head.translate(0, 0, height / 2);
  return head;
}

// Sweep a closed profile (points in [across, up]) along a path of frames.
// frames: [{ p: Vector3, t: Vector3 (tangent), b: Vector3 (across), width, thickness, v }]
export function sweep(frames, profile) {
  const ringSize = profile.length;
  const positions = [];
  const uvs = [];
  const indices = [];
  frames.forEach((f, i) => {
    const n = new THREE.Vector3().crossVectors(f.t, f.b).normalize();
    for (let j = 0; j < ringSize; j++) {
      const [u, w] = profile[j];
      const p = f.p.clone().addScaledVector(f.b, u * f.width).addScaledVector(n, w * f.thickness);
      positions.push(p.x, p.y, p.z);
      uvs.push(u + 0.5, f.v);
    }
    if (i > 0) {
      const a = (i - 1) * ringSize;
      const b = i * ringSize;
      for (let j = 0; j < ringSize; j++) {
        const j2 = (j + 1) % ringSize;
        indices.push(a + j, b + j, b + j2, a + j, b + j2, a + j2);
      }
    }
  });
  // Cap the start and end.
  const cap = (start, flip) => {
    const center = positions.length / 3;
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let j = 0; j < ringSize; j++) {
      cx += positions[(start + j) * 3];
      cy += positions[(start + j) * 3 + 1];
      cz += positions[(start + j) * 3 + 2];
    }
    positions.push(cx / ringSize, cy / ringSize, cz / ringSize);
    uvs.push(0.5, 0);
    for (let j = 0; j < ringSize; j++) {
      const j2 = (j + 1) % ringSize;
      flip ? indices.push(center, start + j2, start + j) : indices.push(center, start + j, start + j2);
    }
  };
  cap(0, false);
  cap((frames.length - 1) * ringSize, true);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

// Rounded-rectangle cross-section for straps, centred, as [across, up] pairs.
export function roundedProfile(segments = 6, radius = 0.35) {
  const pts = [];
  const corner = (cx, cy, start) => {
    for (let i = 0; i <= segments; i++) {
      const a = start + (i / segments) * (Math.PI / 2);
      pts.push([cx + Math.cos(a) * radius * 0.08, cy + Math.sin(a) * radius]);
    }
  };
  corner(0.5 - radius * 0.08, 0.5 - radius, 0);
  corner(-0.5 + radius * 0.08, 0.5 - radius, Math.PI / 2);
  corner(-0.5 + radius * 0.08, -0.5 + radius, Math.PI);
  corner(0.5 - radius * 0.08, -0.5 + radius, (Math.PI * 3) / 2);
  return pts;
}
