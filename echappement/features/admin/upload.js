"use client";

import { postJson } from "@/lib/client-fetch";

const TYPES_BY_EXT = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif", glb: "model/gltf-binary", gltf: "model/gltf+json" };

/*
  Chunked upload to the media library: declare the file, send it in pieces no larger than
  the server's chunk size (so it fits serverless request limits), then ask the server to
  assemble and verify it. Resolves to { id, url, kind, filename } or throws with a message.
*/
export async function uploadFile(file, { alt = "", onProgress } = {}) {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const type = TYPES_BY_EXT[ext] ?? file.type;
  const init = await postJson("/api/admin/media", { filename: file.name, type, size: file.size, alt });
  if (!init.ok) throw new Error(init.fields?.type ? "This file type isn't accepted." : init.error);
  for (let i = 0; i < init.chunkCount; i++) {
    const body = file.slice(i * init.chunkSize, Math.min(file.size, (i + 1) * init.chunkSize));
    let res;
    for (let attempt = 0; attempt < 3; attempt++) {
      res = await fetch(`/api/admin/media/${init.id}/chunks/${i}`, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body }).catch(() => null);
      if (res?.ok) break;
      if (res && res.status < 500) break;
      await new Promise((r) => setTimeout(r, 600 * (attempt + 1)));
    }
    if (!res?.ok) {
      const data = res ? await res.json().catch(() => ({})) : {};
      throw new Error(data.error || "The upload was interrupted. Please try again.");
    }
    onProgress?.((i + 1) / init.chunkCount);
  }
  const done = await postJson(`/api/admin/media/${init.id}/complete`);
  if (!done.ok) throw new Error(done.error);
  return done;
}

export const ACCEPT_IMAGES = ".jpg,.jpeg,.png,.webp,.avif";
export const ACCEPT_MODELS = ".glb,.gltf";
