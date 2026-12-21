import "server-only";
import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";
import { MEDIA_TYPES } from "@/lib/validation";

/*
  Uploaded files (images and 3D models). Bytes go to one of two drivers, chosen with
  MEDIA_STORAGE:
    "local"     files under MEDIA_LOCAL_DIR (default ./storage/media), for Linux/Node hosting
    "database"  MediaChunk rows in Postgres, for hosts with no writable disk (Vercel)
  Uploads arrive in chunks of CHUNK_SIZE so no single request exceeds the 4.5 MB body limit of
  serverless platforms. Files are served by app/media/[id]/[name]/route.js.
*/
export const CHUNK_SIZE = 3 * 1024 * 1024;

export function storageDriver() {
  const driver = process.env.MEDIA_STORAGE || (process.env.VERCEL ? "database" : "local");
  if (driver !== "local" && driver !== "database") throw new Error(`Unknown MEDIA_STORAGE "${driver}".`);
  return driver;
}

function localDir() {
  // turbopackIgnore: runtime storage, not source; keeps the build from tracing the whole project.
  return path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.MEDIA_LOCAL_DIR || "./storage/media");
}

function safeName(filename) {
  const base = filename.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").replace(/^[-.]+/, "").slice(-80);
  return base || "file";
}

export function mediaUrl(media) {
  return `/media/${media.id}/${encodeURIComponent(media.filename)}`;
}

export async function startUpload({ filename, type, size, alt }, user) {
  const spec = MEDIA_TYPES[type];
  if (!spec) throw new HttpError(415, "This file type isn't accepted.");
  if (size > spec.max) throw new HttpError(413, `Files of this type can be up to ${Math.round(spec.max / 1048576)} MB.`);
  const name = safeName(filename);
  const ext = path.extname(name).slice(1).toLowerCase();
  if (ext !== spec.ext && !(spec.ext === "jpg" && ext === "jpeg")) throw new HttpError(415, `The file name should end in .${spec.ext}.`);
  const storage = storageDriver();
  const media = await db.media.create({
    data: {
      kind: spec.kind,
      filename: name,
      mimeType: type,
      size,
      storage,
      storageKey: `${new Date().toISOString().slice(0, 7)}/${randomBytes(8).toString("hex")}-${name}`,
      alt,
      chunkCount: Math.ceil(size / CHUNK_SIZE),
      uploadedById: user.id,
    },
  });
  return { id: media.id, chunkSize: CHUNK_SIZE, chunkCount: media.chunkCount };
}

export async function writeChunk(id, index, bytes) {
  const media = await db.media.findUnique({ where: { id } });
  if (!media || media.status !== "UPLOADING") throw new HttpError(404, "Upload not found or already finished.");
  if (!Number.isInteger(index) || index < 0 || index >= media.chunkCount) throw new HttpError(400, "Chunk index out of range.");
  const expected = index === media.chunkCount - 1 ? media.size - index * CHUNK_SIZE : CHUNK_SIZE;
  if (bytes.length !== expected) throw new HttpError(400, `Chunk ${index} should be ${expected} bytes.`);
  if (index === 0) checkSignature(media.mimeType, bytes);

  if (media.storage === "database") {
    await db.mediaChunk.upsert({
      where: { mediaId_index: { mediaId: id, index } },
      update: { data: bytes },
      create: { mediaId: id, index, data: bytes },
    });
  } else {
    const dir = path.join(/*turbopackIgnore: true*/ localDir(), ".parts", id);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(/*turbopackIgnore: true*/ dir, String(index)), bytes);
  }
}

export async function finishUpload(id) {
  const media = await db.media.findUnique({ where: { id } });
  if (!media || media.status !== "UPLOADING") throw new HttpError(404, "Upload not found or already finished.");
  if (media.storage === "database") {
    const have = await db.mediaChunk.count({ where: { mediaId: id } });
    if (have !== media.chunkCount) throw new HttpError(409, `Upload incomplete: ${have} of ${media.chunkCount} parts received.`);
  } else {
    const parts = path.join(/*turbopackIgnore: true*/ localDir(), ".parts", id);
    const target = path.join(/*turbopackIgnore: true*/ localDir(), media.storageKey);
    await fs.mkdir(path.dirname(target), { recursive: true });
    const handle = await fs.open(target, "w");
    try {
      for (let i = 0; i < media.chunkCount; i++) {
        const buf = await fs.readFile(path.join(/*turbopackIgnore: true*/ parts, String(i))).catch(() => null);
        if (!buf) throw new HttpError(409, `Upload incomplete: part ${i + 1} is missing.`);
        await handle.write(buf);
      }
    } finally {
      await handle.close();
    }
    await fs.rm(parts, { recursive: true, force: true });
  }
  return db.media.update({ where: { id }, data: { status: "READY" } });
}

// Reject files whose first bytes don't match their declared type.
function checkSignature(type, bytes) {
  const b = bytes;
  const ok = {
    "image/jpeg": () => b[0] === 0xff && b[1] === 0xd8,
    "image/png": () => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
    "image/webp": () => b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP",
    "image/avif": () => b.subarray(4, 8).toString() === "ftyp",
    "model/gltf-binary": () => b.subarray(0, 4).toString() === "glTF",
    "model/gltf+json": () => b.subarray(0, 64).toString().trimStart().startsWith("{"),
  }[type];
  if (!ok?.()) throw new HttpError(415, "The file's contents don't match its type.");
}

export async function readMedia(media) {
  if (media.storage === "database") {
    const chunks = await db.mediaChunk.findMany({ where: { mediaId: media.id }, orderBy: { index: "asc" }, select: { data: true } });
    return { body: Buffer.concat(chunks.map((c) => Buffer.from(c.data))) };
  }
  const file = path.join(/*turbopackIgnore: true*/ localDir(), media.storageKey);
  if (!file.startsWith(localDir() + path.sep)) throw new HttpError(404, "Not found.");
  await fs.access(file).catch(() => {
    throw new HttpError(404, "Not found.");
  });
  return { body: Readable.toWeb(createReadStream(file)) };
}

export async function deleteMedia(id) {
  const media = await db.media.findUnique({ where: { id } });
  if (!media) return null;
  if (media.storage === "local") {
    await fs.rm(path.join(/*turbopackIgnore: true*/ localDir(), media.storageKey), { force: true });
    await fs.rm(path.join(/*turbopackIgnore: true*/ localDir(), ".parts", id), { recursive: true, force: true });
  }
  await db.media.delete({ where: { id } });
  return media;
}

// A GLB's node names, so the admin can map them to watch components.
export async function glbNodeNames(media) {
  if (media.mimeType !== "model/gltf-binary" && media.mimeType !== "model/gltf+json") return [];
  const { body } = await readMedia(media);
  const buf = Buffer.isBuffer(body) ? body : Buffer.from(await new Response(body).arrayBuffer());
  let jsonText;
  if (media.mimeType === "model/gltf-binary") {
    if (buf.length < 20 || buf.subarray(0, 4).toString() !== "glTF") return [];
    const chunkLength = buf.readUInt32LE(12);
    if (buf.readUInt32LE(16) !== 0x4e4f534a) return [];
    jsonText = buf.subarray(20, 20 + chunkLength).toString("utf8");
  } else {
    jsonText = buf.toString("utf8");
  }
  try {
    const gltf = JSON.parse(jsonText);
    return [...new Set((gltf.nodes ?? []).map((n) => n.name).filter(Boolean))].slice(0, 500);
  } catch {
    return [];
  }
}
