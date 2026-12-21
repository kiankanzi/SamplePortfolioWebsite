import * as THREE from "three";

/*
  2D outlines for the five case shapes. Each returns a THREE.Path/Shape centred on the
  origin in the XY plane (Y = 12 o'clock). `r` is the half-width of the dial opening.
*/

export function circlePath(r, segments = 96, ccw = true) {
  const path = new THREE.Path();
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2 * (ccw ? 1 : -1);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    i === 0 ? path.moveTo(x, y) : path.lineTo(x, y);
  }
  return path;
}

export function roundedRectPoints(w, h, radius, segs = 8) {
  const pts = [];
  const r = Math.min(radius, w / 2, h / 2);
  const corners = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI],
    [w / 2 - r, -h / 2 + r, (Math.PI * 3) / 2],
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= segs; i++) {
      const a = start + (i / segs) * (Math.PI / 2);
      pts.push(new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
    }
  }
  return pts;
}

function polygonPoints(n, r, rotation = 0, cornerRadius = 0, segs = 4) {
  if (!cornerRadius) {
    return Array.from({ length: n }, (_, i) => {
      const a = rotation + (i / n) * Math.PI * 2;
      return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r);
    });
  }
  // Rounded polygon: round each vertex with a small arc.
  const pts = [];
  const inner = r - cornerRadius / Math.cos(Math.PI / n);
  for (let i = 0; i < n; i++) {
    const a = rotation + (i / n) * Math.PI * 2;
    const cx = Math.cos(a) * inner;
    const cy = Math.sin(a) * inner;
    for (let k = 0; k <= segs; k++) {
      const t = a - Math.PI / n + (k / segs) * ((2 * Math.PI) / n);
      pts.push(new THREE.Vector2(cx + Math.cos(t) * cornerRadius, cy + Math.sin(t) * cornerRadius));
    }
  }
  return pts;
}

function tonneauPoints(w, h, bulge, segs = 24) {
  // Barrel: straight top and bottom, convex sides, rounded corners.
  const pts = [];
  const side = (sign) => {
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const y = sign * (h / 2 - t * h);
      const x = sign * (w / 2 + bulge * Math.sin(t * Math.PI));
      pts.push(new THREE.Vector2(x, y));
    }
  };
  side(1);
  side(-1);
  return roundCorners(pts, 0.18);
}

function roundCorners(pts, amount) {
  // Chaikin smoothing, two passes, keeps the outline closed and soft.
  let p = pts;
  for (let pass = 0; pass < 2; pass++) {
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

/*
  Outlines for one shape at a given dial half-width r:
    caseOuter – the middle case silhouette (lugs included for non-round shapes)
    bezelOuter / bezelInner – the bezel ring
    dial – the dial opening
  Round cases return circles and use separate lug geometry.
*/
export function outlinesFor(shape, r) {
  switch (shape) {
    case "octagon":
      return {
        caseOuter: polygonPoints(8, r * 1.3, Math.PI / 8, r * 0.18),
        bezelOuter: polygonPoints(8, r * 1.22, Math.PI / 8, r * 0.12),
        bezelInner: null,
        dial: null,
        lugSpan: r * 1.02,
      };
    case "cushion":
      return {
        caseOuter: roundedRectPoints(r * 2.36, r * 2.36, r * 0.6),
        bezelOuter: roundedRectPoints(r * 2.2, r * 2.2, r * 0.52),
        bezelInner: roundedRectPoints(r * 1.88, r * 1.88, r * 0.4),
        dial: roundedRectPoints(r * 1.88, r * 1.88, r * 0.4),
        lugSpan: r * 1.18,
      };
    case "rectangle":
      return {
        caseOuter: roundedRectPoints(r * 1.86, r * 2.86, r * 0.12),
        bezelOuter: roundedRectPoints(r * 1.62, r * 2.5, r * 0.1),
        bezelInner: roundedRectPoints(r * 1.42, r * 2.12, r * 0.08),
        dial: roundedRectPoints(r * 1.42, r * 2.12, r * 0.08),
        lugSpan: r * 1.43,
      };
    case "tonneau":
      return {
        caseOuter: tonneauPoints(r * 1.9, r * 2.7, r * 0.22),
        bezelOuter: tonneauPoints(r * 1.72, r * 2.46, r * 0.19),
        bezelInner: tonneauPoints(r * 1.42, r * 2.1, r * 0.16),
        dial: tonneauPoints(r * 1.42, r * 2.1, r * 0.16),
        lugSpan: r * 1.35,
      };
    default:
      return { caseOuter: null, bezelOuter: null, bezelInner: null, dial: null, lugSpan: r * 1.16 };
  }
}

export function shapeFromPoints(points, holes = []) {
  const shape = new THREE.Shape(points);
  for (const hole of holes) shape.holes.push(hole instanceof THREE.Path ? hole : new THREE.Path(hole));
  return shape;
}

// Planar UVs: map XY into [0,1] using a square of half-size `half`, centred on the origin.
export function planarUV(geometry, half) {
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / (half * 2) + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / (half * 2) + 0.5;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return geometry;
}

// Half extents of an outline.
export function extents(points) {
  let x = 0;
  let y = 0;
  for (const p of points) {
    x = Math.max(x, Math.abs(p.x));
    y = Math.max(y, Math.abs(p.y));
  }
  return { x, y };
}
