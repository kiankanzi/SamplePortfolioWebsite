"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { StudioLights } from "@/features/watch3d/studio-lights";
import { DEFAULT_APPEARANCE, normalizeAppearance } from "@/features/watch3d/appearance";
import { createMaterials } from "@/features/watch3d/materials";
import { planarUV } from "@/features/watch3d/geometry/shapes";
import { escapeWheelShape, extrudeZ, gearShape, latheZ, merge, placed, screwGeometry } from "@/features/watch3d/geometry/primitives";

/*
  A flying one-minute tourbillon, built from the same parts and materials as the watches.
  The escapement (escape wheel, pallet fork, balance) rides in a cage; the escape pinion rolls
  round a fixed wheel, and that is what turns the cage. Radii in units of the cage radius.
*/
const PINION = 0.075;
const FIXED = 0.86;
const ESCAPE_Y = -(FIXED + PINION);
const BALANCE = 0.6;
const BEATS = 6; // per second: 21,600 an hour, 3 Hz
const SWING = 2.4; // radians either side of rest

const ring = (r0, r1, z0, z1, b = 0.008) => latheZ([[r0, z0], [r1 - b, z0], [r1, z0 + b], [r1, z1 - b], [r1 - b, z1], [r0 + b, z1], [r0, z1 - b], [r0, z0]], 160);
const rod = (r, z0, z1, x = 0, y = 0) => {
  const g = new THREE.CylinderGeometry(r, r, z1 - z0, 24);
  g.rotateX(Math.PI / 2);
  g.translate(x, y, (z0 + z1) / 2);
  return g;
};

// A tapering arm from the hub to the rim.
function arm(angle, r, w0, w1, z, depth) {
  const s = new THREE.Shape();
  s.moveTo(0.05, -w0);
  s.quadraticCurveTo(r * 0.5, -w1 * 0.7, r, -w1);
  s.lineTo(r, w1);
  s.quadraticCurveTo(r * 0.5, w1 * 0.7, 0.05, w0);
  s.closePath();
  return placed(extrudeZ(s, depth, z, { bevel: 0.008 }), { rotation: [0, 0, angle] });
}

function build() {
  const arms = [0, 1, 2].map((i) => Math.PI / 2 + (i * Math.PI * 2) / 3);
  const at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];

  // Movement around the opening: a striped bridge with a polished, bevelled edge.
  const bridge = planarUV(ring(1.32, 1.68, -0.24, -0.06, 0.035), 1.7);
  const jewels = [0.5, 2.6, 4.7].map((a) => at(a, 1.5));
  const fixed = extrudeZ(gearShape({ teeth: 96, outer: FIXED, root: FIXED - 0.045, spokes: 0 }), 0.05, -0.2, { curveSegments: 4 });

  const cageSteel = merge([
    ring(1.13, 1.2, -0.1, -0.05),
    ...arms.map((a) => arm(a, 1.16, 0.075, 0.035, -0.1, 0.045)),
    ...arms.map((a) => rod(0.03, -0.08, 0.5, ...at(a, 1.12))),
  ]);
  const cageTop = merge([...arms.map((a) => arm(a, 1.13, 0.07, 0.032, 0.48, 0.045)), rod(0.095, 0.47, 0.54)]);
  const screw = screwGeometry(0.048, 0.022);
  const screws = merge(arms.map((a) => placed(screw.clone(), { position: [...at(a, 1.12), 0.525] })));

  const rim = new THREE.Shape();
  rim.absarc(0, 0, BALANCE, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, BALANCE * 0.86, 0, Math.PI * 2, true);
  rim.holes.push(hole);
  const weights = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    const g = new THREE.CylinderGeometry(0.032, 0.032, 0.06, 16);
    return placed(g, { position: [...at(a, BALANCE + 0.026), 0.255], rotation: [0, 0, a + Math.PI / 2] });
  });
  const balance = merge([
    extrudeZ(rim, 0.075, 0.22, { bevel: 0.012, curveSegments: 80 }),
    placed(new THREE.BoxGeometry(BALANCE * 1.78, 0.062, 0.035), { position: [0, 0, 0.245] }),
    ...weights,
    rod(0.075, 0.2, 0.3),
  ]);
  const points = Array.from({ length: 12 * 40 + 1 }, (_, i) => {
    const t = (i / 40) * Math.PI * 2;
    const r = BALANCE * (0.14 + (0.56 * i) / 480);
    return new THREE.Vector3(Math.cos(t) * r, Math.sin(t) * r, 0.36);
  });
  const spring = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 960, 0.0055, 5, false);

  // Pallet fork: a lever from the escape wheel to the balance staff, with two ruby stones.
  const f = new THREE.Shape();
  const py = ESCAPE_Y + 0.33;
  f.moveTo(-0.022, -py - 0.1);
  f.lineTo(-0.03, 0.02);
  f.lineTo(-0.17, -0.12);
  f.lineTo(-0.13, -0.17);
  f.lineTo(0, -0.055);
  f.lineTo(0.13, -0.17);
  f.lineTo(0.17, -0.12);
  f.lineTo(0.03, 0.02);
  f.lineTo(0.022, -py - 0.1);
  f.lineTo(0.055, -py - 0.03);
  f.lineTo(0.03, -py - 0.02);
  f.lineTo(0, -py - 0.07);
  f.lineTo(-0.03, -py - 0.02);
  f.lineTo(-0.055, -py - 0.03);
  f.closePath();
  const fork = extrudeZ(f, 0.03, 0.05, { bevel: 0.005 });
  const stones = merge([-1, 1].map((s) => placed(new THREE.BoxGeometry(0.034, 0.1, 0.04), { position: [s * 0.142, -0.165, 0.065], rotation: [0, 0, s * 0.5] })));

  return {
    bridge,
    jewels: merge(jewels.map(([x, y]) => rod(0.045, -0.07, -0.048, x, y))),
    chatons: merge(jewels.map(([x, y]) => ring(0.045, 0.075, -0.07, -0.045, 0.004).translate(x, y, 0))),
    fixed,
    cageSteel,
    cageTop,
    screws,
    topJewel: rod(0.045, 0.53, 0.55),
    balance,
    spring,
    escape: merge([extrudeZ(escapeWheelShape(0.21), 0.03, 0.05, { curveSegments: 4 }), rod(0.02, -0.2, 0.12)]),
    pinion: extrudeZ(gearShape({ teeth: 8, outer: PINION, root: PINION * 0.7, spokes: 0 }), 0.1, -0.22, { curveSegments: 2 }),
    fork,
    stones,
    forkY: py,
  };
}

function Mechanism({ speed, held, onFrame }) {
  const g = useMemo(() => build(), []);
  const m = useMemo(() => createMaterials(normalizeAppearance(DEFAULT_APPEARANCE), { quality: "low" }), []);
  const cage = useRef();
  const balance = useRef();
  const spring = useRef();
  const escape = useRef();
  const fork = useRef();
  const lean = useRef();
  const clock = useRef({ beat: 0, turn: 0, last: null });
  useEffect(
    () => () => {
      Object.values(g).forEach((x) => x?.dispose?.());
      Object.values(m).forEach((x) => x?.dispose?.());
    },
    [g, m],
  );
  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05);
    const c = clock.current;
    // Slow motion slows everything. Speeding up only hurries the cage; the balance keeps its beat.
    const beats = dt * BEATS * Math.min(1, speed);
    c.beat += beats;
    const n = Math.floor(c.beat);
    const part = c.beat - n;
    // The train waits, then drops half a tooth in the first moments of every beat.
    const step = n + Math.min(1, part / 0.22);
    // At real speed the cage moves with the escape wheel: a 360th of a turn on every beat.
    const moved = speed <= 1 ? ((step - (c.last ?? step)) * Math.PI * 2) / (60 * BEATS) : (dt * speed * Math.PI * 2) / 60;
    c.last = step;
    if (!held) c.turn += moved;
    // Held means held upright, where gravity's pull is strongest.
    else c.turn = THREE.MathUtils.damp(c.turn, Math.ceil(c.turn / (Math.PI * 2) - 0.02) * Math.PI * 2, 3, dt);
    const cageTurn = c.turn;
    cage.current.rotation.z = -cageTurn;
    escape.current.rotation.z = -(step * Math.PI) / 15;
    const swing = Math.sin(c.beat * Math.PI);
    balance.current.rotation.z = swing * SWING;
    // The spring breathes: wound a little tighter one way, looser the other.
    spring.current.rotation.z = swing * SWING * 0.5;
    spring.current.scale.setScalar(1 - swing * 0.07);
    fork.current.rotation.z = (n % 2 ? 1 : -1) * 0.13 * (Math.min(1, part / 0.12) * 2 - 1);
    lean.current.rotation.x = THREE.MathUtils.damp(lean.current.rotation.x, -0.78 - pointer.y * 0.16, 4, dt);
    lean.current.rotation.y = THREE.MathUtils.damp(lean.current.rotation.y, 0.2 + pointer.x * 0.22, 4, dt);
    onFrame?.(cageTurn, dt * Math.max(1, speed));
  });
  return (
    <group ref={lean} rotation={[-0.78, 0.2, 0]}>
      <mesh geometry={g.bridge} material={m.bridge} />
      <mesh geometry={g.jewels} material={m.ruby} />
      <mesh geometry={g.chatons} material={m.gilt} />
      <mesh geometry={g.fixed} material={m.gilt} />
      <group ref={cage}>
        <mesh geometry={g.cageSteel} material={m.steelPart} />
        <mesh geometry={g.cageTop} material={m.steelPart} />
        <mesh geometry={g.screws} material={m.blued} />
        <mesh geometry={g.topJewel} material={m.ruby} />
        <group ref={balance}>
          <mesh geometry={g.balance} material={m.gilt} />
        </group>
        <group ref={spring}>
          <mesh geometry={g.spring} material={m.blued} />
        </group>
        <group ref={escape} position={[0, ESCAPE_Y, 0]}>
          <mesh geometry={g.escape} material={m.steelPart} />
          <mesh geometry={g.pinion} material={m.steelPart} />
        </group>
        <group ref={fork} position={[0, g.forkY, 0]}>
          <mesh geometry={g.fork} material={m.steelPart} />
          <mesh geometry={g.stones} material={m.ruby} />
        </group>
      </group>
    </group>
  );
}

export function TourbillonScene({ speed, held, active, onFrame, onReady }) {
  return (
    <Canvas
      className="!absolute inset-0 !touch-pan-y"
      frameloop={active ? "always" : "never"}
      dpr={[1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 1.75]}
      camera={{ position: [0, 0, 8.4], fov: 24, near: 0.5, far: 30 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => onReady?.()}
    >
      <StudioLights />
      <Mechanism speed={speed} held={held} onFrame={onFrame} />
    </Canvas>
  );
}
