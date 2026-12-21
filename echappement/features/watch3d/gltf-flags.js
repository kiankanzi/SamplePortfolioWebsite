import { PART_KEYS } from "./parts";

// A GLB can be exploded only when its part map names nodes for at least three components.
export function gltfHasParts(model) {
  const map = model?.partMap;
  if (!map || typeof map !== "object") return false;
  return PART_KEYS.filter((k) => Array.isArray(map[k]) ? map[k].length > 0 : Boolean(map[k])).length >= 3;
}
