"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { BALANCE_POS, buildWatch } from "./geometry/builders";
import { createMaterials, disposeMaterials } from "./materials";
import { makeDialTexture, makeInsertTexture } from "./textures";
import { PARTS } from "./parts";

/*
  The procedural watch: eleven separately built components, each its own group, so the
  exploded view, selection and highlighting work on real parts rather than a single mesh.

  Props
    appearance   normalised appearance (features/watch3d/appearance.js)
    sizeMm       case diameter
    caption      small dial text (e.g. "Automatic")
    explode      { current: 0..1 } ref, read every frame (no re-render while animating)
    selected     part key or null; hovered likewise
    onPick       (key) => void when a part is clicked
    onHover      (key | null) => void
    time         "live" or { h, m, s } for fixed renders
    windFrom     { h, m }: with live time, start here and let the hands run round to now
    beat         seconds-hand steps per second (8 for 28,800 vph, 1 for quartz, 0 for sweep)
    quality      "high" | "low"
    glass        "auto" follows quality; "simple" skips refraction (which draws the scene twice)
    dialSize     dial texture size in pixels, for close-ups
*/
const GOLD = new THREE.Color("#b99a65");
// The parts of an appearance that change geometry; the rest is colour and finish.
const FORM_KEYS = ["shape", "bezel", "case", "indices", "hands", "subdials", "date", "strap", "crownGuards", "rotor"];
const ANCHOR_Z = { crystal: 0.45, bezel: 0.36, hands: 0.2, dial: 0.12, case: 0, movement: -0.1, gearTrain: -0.17, caseBack: -0.5 };
const ANCHOR_REACH = { crystal: 0.74, hands: 0.55, dial: 0.76, movement: 0.78, gearTrain: 0.5 };
// Setting the time on entry: a pause, then the hands run round.
const WIND = { delay: 1.1, length: 2.6 };

function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

export const ProceduralWatch = forwardRef(function ProceduralWatch(
  { appearance, sizeMm = 40, caption, explode, selected = null, hovered = null, onPick, onHover, time = "live", beat = 8, quality = "high", glass = "auto", dialSize, interactive = true, movementLive = true, windFrom = null },
  ref,
) {
  // Geometry depends on the forms only. A change of colour or finish keeps it and swaps materials,
  // which is what lets the design tool answer at once.
  const form = JSON.stringify(FORM_KEYS.map((k) => (k === "case" ? appearance.case === "carbon" : appearance[k])));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const { parts, dims } = useMemo(() => buildWatch(appearance, { sizeMm }), [form, sizeMm]);

  // One material set per part, so a part can be dimmed or lit on its own.
  const materials = useMemo(() => {
    const base = createMaterials(appearance, { quality: glass === "simple" ? "low" : quality });
    const dialTexture = makeDialTexture({
      appearance,
      rd: dims.rd,
      half: dims.dialHalf,
      outline: dims.dialOutline,
      caption,
      date: new Date().getDate(),
      size: dialSize ?? (quality === "high" ? 1024 : 512),
    });
    const glossy = ["lacquer", "enamel"].includes(appearance.dialFinish);
    base.dial = new THREE.MeshPhysicalMaterial({
      map: dialTexture,
      roughness: glossy ? 0.12 : appearance.dialFinish === "matte" ? 0.8 : 0.4,
      metalness: appearance.dialFinish === "sunburst" ? 0.35 : 0.05,
      transparent: appearance.dialFinish === "openworked",
      alphaTest: appearance.dialFinish === "openworked" ? 0.5 : 0,
      // The room is bright: a dial keeps its colour only if it mirrors little of it.
      specularIntensity: 0.2,
    });
    const insertMesh = parts.bezel.find((m) => m.insert);
    if (insertMesh) {
      base.insert = new THREE.MeshPhysicalMaterial({
        map: makeInsertTexture({ appearance, r0: insertMesh.insert.r0, r1: insertMesh.insert.r1 }),
        roughness: 0.1,
        metalness: 0,
        specularIntensity: 0.2,
      });
    }
    base.gmtHand = new THREE.MeshPhysicalMaterial({ color: appearance.bezelColor2 || "#b4202a", metalness: 0.3, roughness: 0.3 });
    base.linkCenter = appearance.case.startsWith("twoTone") ? base.accent : base.polished;

    const perPart = {};
    for (const part of PARTS) {
      const cache = new Map();
      perPart[part.key] = (key) => {
        if (!cache.has(key)) {
          const m = base[key] ?? base.polished;
          const c = m.clone();
          c.userData.baseOpacity = m.opacity;
          c.userData.baseTransparent = m.transparent;
          c.userData.baseEmissive = m.emissive ? m.emissive.clone() : null;
          c.userData.baseEmissiveIntensity = m.emissiveIntensity ?? 0;
          cache.set(key, c);
        }
        return cache.get(key);
      };
      perPart[part.key].cache = cache;
    }
    return { base, perPart };
  }, [appearance, quality, glass, dialSize, caption, dims, parts]);

  useEffect(() => {
    return () => {
      for (const p of Object.values(materials.perPart)) for (const m of p.cache.values()) m.dispose();
      disposeMaterials(materials.base);
    };
  }, [materials]);

  useEffect(() => {
    return () => {
      for (const list of Object.values(parts)) {
        const all = Array.isArray(list) ? list : Object.values(list).flat();
        for (const item of all) {
          if (!item) continue;
          item.geometry?.dispose?.();
          item.meshes?.forEach((m) => m.geometry.dispose());
        }
      }
    };
  }, [parts]);

  const groups = useRef({});
  const strapTop = useRef();
  const strapBottom = useRef();
  const hands = useRef({});
  const wheels = useRef([]);
  const balance = useRef();
  const rotor = useRef();
  const subHands = useRef([]);
  const highlight = useRef({ selected: null, hovered: null });
  const windStart = useRef(null);

  useImperativeHandle(ref, () => ({
    partWorldPosition(key) {
      const g = groups.current[key];
      if (!g) return null;
      const box = new THREE.Box3().setFromObject(g);
      return box.getCenter(new THREE.Vector3());
    },
    // The point on a part where a label's line should touch it, at its top (side 1) or bottom (-1).
    partAnchor(key, side, out) {
      const g = groups.current[key];
      if (!g) return null;
      if (key === "crown") out.set(dims.caseExt.x + 0.1, 0, -0.06);
      else if (key === "balance") out.set(BALANCE_POS.x * dims.rm, BALANCE_POS.y * dims.rm + side * BALANCE_POS.r * dims.rm, -0.24);
      else out.set(0, side * (ANCHOR_REACH[key] ?? 0.96) * dims.caseExt.y, ANCHOR_Z[key] ?? 0);
      g.updateWorldMatrix(true, false);
      return g.localToWorld(out);
    },
  }));

  // Apply selection: dim every other part, light the chosen one.
  useEffect(() => {
    highlight.current = { selected, hovered };
    for (const part of PARTS) {
      const dim = selected && selected !== part.key;
      for (const m of materials.perPart[part.key].cache.values()) {
        const wantTransparent = dim || m.userData.baseTransparent;
        if (m.transparent !== wantTransparent) {
          m.transparent = wantTransparent;
          m.depthWrite = !dim && !m.userData.baseTransparent;
          m.needsUpdate = true;
        }
      }
    }
  }, [selected, hovered, materials]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = explode?.current ?? 0;

    // Exploded positions with a front-to-back stagger.
    for (const part of PARTS) {
      const g = groups.current[part.key];
      if (!g) continue;
      const local = easeInOut(THREE.MathUtils.clamp((p - part.delay) / (1 - 0.4), 0, 1));
      g.position.set(part.explode[0] * local, part.explode[1] * local, part.explode[2] * local);
      if (part.key === "strap") {
        const spread = (part.strapSpread ?? 1) * local;
        strapTop.current?.position.set(0, spread, -0.15 * local);
        strapBottom.current?.position.set(0, -spread, -0.15 * local);
      }
      // Fade toward the selection target.
      const { selected: sel, hovered: hov } = highlight.current;
      const dimTarget = sel && sel !== part.key ? 0.14 : 1;
      const glow = sel === part.key ? 0.22 + 0.08 * Math.sin(t * 3) : hov === part.key ? 0.12 : 0;
      for (const m of materials.perPart[part.key].cache.values()) {
        const target = m.userData.baseTransparent ? Math.min(m.userData.baseOpacity, dimTarget) : dimTarget;
        m.opacity = THREE.MathUtils.damp(m.opacity, target, 8, delta);
        if (m.emissive) {
          if (glow > 0) {
            m.emissive.copy(GOLD);
            m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, glow, 10, delta);
          } else {
            m.emissiveIntensity = THREE.MathUtils.damp(m.emissiveIntensity, m.userData.baseEmissiveIntensity, 10, delta);
            if (m.emissiveIntensity < 0.002 && m.userData.baseEmissive) m.emissive.copy(m.userData.baseEmissive);
          }
        }
      }
    }

    // Time on the hands.
    let h;
    let m;
    let s;
    if (time === "live") {
      const now = new Date();
      const ms = now.getMilliseconds() / 1000;
      const sec = now.getSeconds() + ms;
      s = beat > 0 ? Math.floor(sec * beat) / beat : sec;
      m = now.getMinutes() + sec / 60;
      h = (now.getHours() % 12) + m / 60;
      if (windFrom) {
        windStart.current ??= t;
        const w = easeInOut(THREE.MathUtils.clamp((t - windStart.current - WIND.delay) / WIND.length, 0, 1));
        if (w < 1) {
          // The shorter way round, as you would turn the crown.
          const start = windFrom.h + windFrom.m / 60;
          const gap = ((h - start + 18) % 12) - 6;
          h = (start + gap * w + 12) % 12;
          m = (h % 1) * 60;
        }
      }
    } else {
      s = time.s;
      m = time.m + s / 60;
      h = (time.h % 12) + m / 60;
    }
    const H = hands.current;
    if (H.hour) H.hour.rotation.z = -(h / 12) * Math.PI * 2;
    if (H.minute) H.minute.rotation.z = -(m / 60) * Math.PI * 2;
    if (H.second) H.second.rotation.z = -(s / 60) * Math.PI * 2;
    if (H.gmt) H.gmt.rotation.z = -(((h + 3) % 24) / 24) * Math.PI * 2;
    subHands.current.forEach((sh) => {
      if (!sh) return;
      if (sh.userData.at === 9) sh.rotation.z = -(s / 60) * Math.PI * 2;
    });

    // The movement runs while the watch is on screen.
    if (movementLive) {
      wheels.current.forEach((w) => {
        if (!w) return;
        if (w.userData.escape) w.rotation.z = -Math.floor(t * 8) * ((Math.PI * 2) / 15 / 2) * 0.2;
        else w.rotation.z -= w.userData.speed * delta * 0.15;
      });
      if (balance.current) balance.current.rotation.z = Math.sin(t * Math.PI * 2 * 1.2) * 2.4;
      if (rotor.current) rotor.current.rotation.z = Math.sin(t * 0.35) * 1.8 + t * 0.05;
    }
  });

  const pickFrom = (e) => {
    // The crystal sits right over the dial; let clicks pass through it unless it is apart.
    const hits = e.intersections.filter((i) => i.object.userData.part);
    if (!hits.length) return null;
    const first = hits[0];
    if (first.object.userData.glass) {
      const next = hits.find((i) => !i.object.userData.glass);
      if (next && next.distance - first.distance < 0.4) return next.object.userData.part;
    }
    return first.object.userData.part;
  };

  const handlers = interactive
    ? {
        onPointerMove: (e) => {
          e.stopPropagation();
          const key = pickFrom(e);
          if (key !== highlight.current.hovered) onHover?.(key);
        },
        onPointerOut: () => onHover?.(null),
        onClick: (e) => {
          e.stopPropagation();
          const key = pickFrom(e);
          if (key) onPick?.(key);
        },
      }
    : {};

  const renderMeshes = (list, partKey) =>
    list.map((item, i) => (
      <mesh
        key={i}
        geometry={item.geometry}
        material={materials.perPart[partKey](item.material)}
        renderOrder={item.renderOrder ?? 0}
        userData={{ part: partKey, glass: item.material === "crystal" }}
        castShadow={false}
        receiveShadow={false}
      />
    ));

  return (
    <group {...handlers}>
      <group ref={(el) => (groups.current.crystal = el)}>{renderMeshes(parts.crystal, "crystal")}</group>
      <group ref={(el) => (groups.current.bezel = el)}>{renderMeshes(parts.bezel, "bezel")}</group>
      <group ref={(el) => (groups.current.hands = el)}>
        <group ref={(el) => (hands.current.hour = el)}>{renderMeshes(parts.hands.hour, "hands")}</group>
        <group ref={(el) => (hands.current.minute = el)}>{renderMeshes(parts.hands.minute, "hands")}</group>
        {parts.hands.gmt ? <group ref={(el) => (hands.current.gmt = el)}>{renderMeshes(parts.hands.gmt, "hands")}</group> : null}
        <group ref={(el) => (hands.current.second = el)}>{renderMeshes(parts.hands.second, "hands")}</group>
        {renderMeshes(parts.hands.hub, "hands")}
        {parts.hands.subs.map((s, i) => (
          <group key={i} position={[s.x, s.y, 0]}>
            <group ref={(el) => (subHands.current[i] = el)} userData={{ at: s.at }} rotation={[0, 0, s.at === 3 ? -0.6 : s.at === 6 ? 1.1 : 0]}>
              {renderMeshes(s.meshes, "hands")}
            </group>
          </group>
        ))}
      </group>
      <group ref={(el) => (groups.current.dial = el)}>{renderMeshes(parts.dial, "dial")}</group>
      <group ref={(el) => (groups.current.case = el)}>{renderMeshes(parts.case, "case")}</group>
      <group ref={(el) => (groups.current.crown = el)}>{renderMeshes(parts.crown, "crown")}</group>
      <group ref={(el) => (groups.current.movement = el)}>
        {renderMeshes(parts.movement.filter((m) => !m.rotor), "movement")}
        <group ref={rotor}>{renderMeshes(parts.movement.filter((m) => m.rotor), "movement")}</group>
      </group>
      <group ref={(el) => (groups.current.gearTrain = el)}>
        {parts.gearTrain.map((w, i) => (
          <group key={w.key} position={w.position}>
            <group ref={(el) => (wheels.current[i] = el)} userData={{ speed: w.speed, escape: w.escape }}>
              {renderMeshes(w.meshes, "gearTrain")}
            </group>
          </group>
        ))}
      </group>
      <group ref={(el) => (groups.current.balance = el)}>
        {parts.balance.map((b, i) => (
          <group key={i} position={b.position}>
            <group ref={balance}>{renderMeshes(b.meshes, "balance")}</group>
          </group>
        ))}
      </group>
      <group ref={(el) => (groups.current.caseBack = el)}>{renderMeshes(parts.caseBack, "caseBack")}</group>
      <group ref={(el) => (groups.current.strap = el)}>
        <group ref={strapTop}>{renderMeshes(parts.strap.top, "strap")}</group>
        <group ref={strapBottom}>{renderMeshes(parts.strap.bottom, "strap")}</group>
      </group>
    </group>
  );
});
