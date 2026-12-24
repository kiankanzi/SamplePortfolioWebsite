import * as THREE from "three";
import { CASE_METALS } from "./appearance";
import { makeCarbonTexture, makePerlageTexture, makeStrapTexture, makeStripesTexture } from "./textures";

/*
  Materials for one watch. Polished and brushed variants of the case metal, a separate
  accent metal for two-tone references, movement finishes, sapphire and lume.
  `quality` "high" uses transmission for the crystal; "low" falls back to cheap transparency.
*/
export function createMaterials(appearance, { quality = "high" } = {}) {
  const metal = CASE_METALS[appearance.case];
  const isCeramic = appearance.case === "blackCeramic" || appearance.case === "whiteCeramic";
  const isCarbon = appearance.case === "carbon";
  const carbonMap = isCarbon ? makeCarbonTexture() : null;

  const polished = new THREE.MeshPhysicalMaterial({
    color: metal.color,
    metalness: metal.metalness,
    roughness: Math.max(0.06, metal.roughness - 0.1),
    clearcoat: isCeramic || isCarbon ? 0.5 : 0.15,
    clearcoatRoughness: 0.08,
    specularIntensity: isCeramic || isCarbon ? 0.6 : 1,
    map: carbonMap,
  });
  const brushed = polished.clone();
  brushed.roughness = Math.min(0.55, metal.roughness + 0.14);
  brushed.clearcoat = isCeramic ? 0.6 : 0;

  const accentColor = metal.accent ?? metal.color;
  const accent = new THREE.MeshPhysicalMaterial({
    color: accentColor,
    metalness: 1,
    roughness: 0.16,
    envMapIntensity: 1.3,
  });

  const hand = new THREE.MeshPhysicalMaterial({
    color: appearance.handColor,
    metalness: 0.95,
    roughness: 0.14,
    envMapIntensity: 1.4,
  });
  const handAccent = new THREE.MeshPhysicalMaterial({
    color: appearance.accent,
    metalness: 0.4,
    roughness: 0.3,
    envMapIntensity: 1.1,
  });
  const lume = new THREE.MeshStandardMaterial({
    color: "#eef2e7",
    emissive: "#bfe8d0",
    emissiveIntensity: 0.06,
    roughness: 0.6,
  });

  const crystal =
    quality === "high"
      ? new THREE.MeshPhysicalMaterial({
          color: "#ffffff",
          metalness: 0,
          roughness: 0.02,
          transmission: 1,
          thickness: 0.12,
          ior: 1.77,
          transparent: true,
          opacity: 1,
          specularIntensity: 0.12, // sapphire is coated against reflections
          envMapIntensity: 0.55,
          depthWrite: false,
        })
      : new THREE.MeshPhysicalMaterial({
          color: "#e9f0ff",
          metalness: 0,
          roughness: 0.02,
          transparent: true,
          opacity: 0.08,
          envMapIntensity: 0.6,
          depthWrite: false,
        });

  const plate = new THREE.MeshStandardMaterial({
    color: "#c8c9c4",
    metalness: 0.85,
    roughness: 0.42,
    map: makePerlageTexture(),
    envMapIntensity: 1,
  });
  const bridge = new THREE.MeshPhysicalMaterial({
    color: "#d6d7d2",
    metalness: 0.95,
    roughness: 0.26,
    map: makeStripesTexture(),
    envMapIntensity: 1.2,
  });
  const gilt = new THREE.MeshPhysicalMaterial({
    color: "#d8b46a",
    metalness: 1,
    roughness: 0.24,
    envMapIntensity: 1.3,
  });
  const steelPart = new THREE.MeshPhysicalMaterial({ color: "#d0d2d4", metalness: 1, roughness: 0.18 });
  const blued = new THREE.MeshPhysicalMaterial({ color: "#2b4fa8", metalness: 1, roughness: 0.22, envMapIntensity: 1.4 });
  const ruby = new THREE.MeshPhysicalMaterial({ color: "#a0122e", metalness: 0, roughness: 0.08, clearcoat: 1, sheen: 0.3, envMapIntensity: 1.5 });
  const gasket = new THREE.MeshStandardMaterial({ color: "#111", roughness: 0.8 });

  let strap = null;
  if (["leather", "rubber", "fabric"].includes(appearance.strap)) {
    const map = makeStrapTexture(appearance.strap, appearance.strapColor);
    strap = new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      map,
      roughness: appearance.strap === "rubber" ? 0.62 : appearance.strap === "fabric" ? 0.9 : 0.55,
      metalness: 0,
      clearcoat: appearance.strap === "leather" ? 0.25 : 0,
      clearcoatRoughness: 0.5,
      sheen: appearance.strap === "fabric" ? 0.6 : 0,
      sheenColor: new THREE.Color("#ffffff"),
    });
  }

  const all = { polished, brushed, accent, hand, handAccent, lume, crystal, plate, bridge, gilt, steelPart, blued, ruby, gasket, strap };
  return all;
}

export function disposeMaterials(materials) {
  for (const m of Object.values(materials)) {
    if (!m) continue;
    for (const key of ["map", "normalMap", "roughnessMap"]) m[key]?.dispose?.();
    m.dispose();
  }
}
