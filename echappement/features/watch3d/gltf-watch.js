"use client";

import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { PARTS, PART_BY_KEY } from "./parts";

/*
  A watch loaded from a GLB/GLTF file (Draco and Meshopt compression supported; decoders are
  served locally from /draco). The file is scaled to the procedural watch's size.

  Only nodes named in model.partMap ({ crystal: "Glass", dial: "Dial_01", … }) become parts:
  they explode, can be selected and are highlighted. A file without a part map is shown
  whole; the viewer then says the exploded view isn't available for it.
*/
const GOLD = new THREE.Color("#b99a65");

export const GltfWatch = forwardRef(function GltfWatch({ model, explode, selected, hovered, onPick, onHover }, ref) {
  const gltf = useGLTF(model.url, "/draco/", true);

  const { root, mapped, scale } = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.traverse((o) => {
      if (o.isMesh) {
        o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
        o.castShadow = false;
      }
    });
    // Fit the file to roughly the size of the procedural watch.
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const fit = (9 / Math.max(size.x, size.y, size.z, 1e-6)) * (model.scale || 1);
    // The group applies `fit`; centre the file in its own (unscaled) space.
    root.position.sub(center);
    const mapped = [];
    const partMap = model.partMap && typeof model.partMap === "object" ? model.partMap : {};
    for (const [key, nodeName] of Object.entries(partMap)) {
      if (!PART_BY_KEY[key] || !nodeName) continue;
      const node = root.getObjectByName(nodeName);
      if (!node) continue;
      node.userData.partKey = key;
      mapped.push({ key, node, origin: node.position.clone() });
    }
    return { root, mapped, scale: fit };
  }, [gltf, model.partMap, model.scale]);

  const groupRef = useRef();
  useImperativeHandle(ref, () => ({
    partWorldPosition(key) {
      const m = mapped.find((x) => x.key === key);
      if (!m) return null;
      return new THREE.Box3().setFromObject(m.node).getCenter(new THREE.Vector3());
    },
  }));

  useEffect(() => {
    root.traverse((o) => {
      if (!o.isMesh) return;
      let p = o;
      while (p && !p.userData.partKey) p = p.parent;
      const key = p?.userData.partKey;
      const dim = selected && key !== selected;
      for (const m of [].concat(o.material)) {
        m.userData.base ??= { transparent: m.transparent, opacity: m.opacity };
        m.transparent = dim || m.userData.base.transparent;
        m.opacity = dim ? 0.15 : m.userData.base.opacity;
        if (m.emissive) {
          m.emissive.copy(key && (key === selected || key === hovered) ? GOLD : new THREE.Color(0));
          m.emissiveIntensity = key === selected ? 0.25 : key === hovered ? 0.12 : 0;
        }
        m.needsUpdate = true;
      }
    });
  }, [root, selected, hovered]);

  useFrame(() => {
    const p = explode?.current ?? 0;
    for (const { key, node, origin } of mapped) {
      const part = PART_BY_KEY[key];
      const local = THREE.MathUtils.smoothstep(THREE.MathUtils.clamp((p - part.delay) / 0.6, 0, 1), 0, 1);
      // Offsets are in watch units; convert into the node's parent space.
      const k = 1 / (scale * (node.parent?.getWorldScale(new THREE.Vector3()).x || 1));
      node.position.set(origin.x + part.explode[0] * local * k, origin.y + part.explode[1] * local * k, origin.z + part.explode[2] * local * k);
    }
  });

  const keyOf = (o) => {
    let p = o;
    while (p && !p.userData.partKey) p = p.parent;
    return p?.userData.partKey ?? null;
  };

  return (
    <group
      ref={groupRef}
      scale={scale}
      onPointerMove={(e) => {
        e.stopPropagation();
        onHover?.(keyOf(e.object));
      }}
      onPointerOut={() => onHover?.(null)}
      onClick={(e) => {
        if (e.delta > 6) return; // the end of a turn, not a tap
        e.stopPropagation();
        const key = keyOf(e.object);
        if (key) onPick?.(key);
      }}
    >
      <primitive object={root} />
    </group>
  );
});

export { gltfHasParts } from "./gltf-flags";

export const PART_ORDER = PARTS.map((p) => p.key);
