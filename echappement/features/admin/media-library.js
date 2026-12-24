"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Copy, Trash2, Upload } from "lucide-react";
import { postJson } from "@/lib/client-fetch";
import { ACCEPT_IMAGES, ACCEPT_MODELS, uploadFile } from "./upload";

function size(bytes) {
  return bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function MediaUploader() {
  const router = useRouter();
  const input = useRef(null);
  const [alt, setAlt] = useState("");
  const [queue, setQueue] = useState([]);
  const [dragging, setDragging] = useState(false);

  async function send(files) {
    const list = [...files];
    setQueue(list.map((f) => ({ name: f.name, progress: 0, error: null, done: false })));
    for (const [i, file] of list.entries()) {
      try {
        await uploadFile(file, {
          alt,
          onProgress: (p) => setQueue((q) => q.map((item, j) => (j === i ? { ...item, progress: p } : item))),
        });
        setQueue((q) => q.map((item, j) => (j === i ? { ...item, done: true, progress: 1 } : item)));
      } catch (e) {
        setQueue((q) => q.map((item, j) => (j === i ? { ...item, error: e.message } : item)));
      }
    }
    setAlt("");
    router.refresh();
  }

  return (
    <div className="mb-10 grid gap-4 lg:grid-cols-[1fr_20rem]">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          if (e.dataTransfer.files.length) send(e.dataTransfer.files);
        }}
        className={`grid place-items-center rounded-tile border border-dashed px-6 py-10 text-center transition-colors ${dragging ? "border-brass bg-linen" : "border-line-strong"}`}
      >
        <Upload className="size-5 text-brass" strokeWidth={1.5} aria-hidden />
        <p className="mt-3 text-sm">Drop images or 3D files here</p>
        <p className="mt-1 text-xs text-stone">JPEG, PNG, WebP or AVIF up to 15 MB · GLB up to 60 MB · GLTF up to 20 MB</p>
        <button type="button" className="btn btn-outline btn-sm mt-5" onClick={() => input.current?.click()}>
          Choose files
        </button>
        <input ref={input} type="file" multiple hidden accept={`${ACCEPT_IMAGES},${ACCEPT_MODELS}`} onChange={(e) => e.target.files.length && send(e.target.files)} />
      </div>
      <div className="grid content-start gap-4">
        <label className="grid gap-1 text-xs text-stone">
          Alt text for the next upload
          <input value={alt} onChange={(e) => setAlt(e.target.value)} maxLength={200} className="input-box h-10 text-sm" placeholder="Describe the image for screen readers" />
        </label>
        {queue.length > 0 && (
          <ul className="grid gap-3 text-xs" aria-live="polite">
            {queue.map((item) => (
              <li key={item.name}>
                <div className="flex justify-between gap-3">
                  <span className="truncate">{item.name}</span>
                  <span className={item.error ? "text-danger" : item.done ? "text-success" : "text-stone"}>
                    {item.error ? "Failed" : item.done ? "Done" : `${Math.round(item.progress * 100)}%`}
                  </span>
                </div>
                <div className="mt-1 h-px bg-line">
                  <div className="h-px origin-left bg-brass transition-transform" style={{ transform: `scaleX(${item.progress})` }} />
                </div>
                {item.error && <p className="mt-1 text-danger">{item.error}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function MediaCard({ item }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  return (
    <li className="grid content-start gap-3">
      <div className="relative grid aspect-square place-items-center overflow-hidden rounded-tile border border-line bg-linen">
        {item.kind === "IMAGE" ? (
          // eslint-disable-next-line @next/next/no-img-element -- library thumbnails are already small; next/image adds nothing here
          <img src={item.url} alt={item.alt ?? ""} loading="lazy" className="size-full object-contain" />
        ) : (
          <Box className="size-10 text-stone" strokeWidth={1} aria-hidden />
        )}
      </div>
      <div className="min-w-0 text-xs">
        <p className="truncate" title={item.filename}>
          {item.filename}
        </p>
        <p className="mt-1 text-stone">
          {size(item.size)} · {item.uploadedBy ?? "—"}
        </p>
        <div className="mt-2 flex gap-3">
          <button
            type="button"
            className="inline-flex items-center gap-1 text-ink-soft hover:text-ink"
            onClick={async () => {
              await navigator.clipboard?.writeText(item.url);
              setNote("Path copied");
              setTimeout(() => setNote(null), 1600);
            }}
          >
            <Copy className="size-3" aria-hidden /> Copy path
          </button>
          <button
            type="button"
            disabled={busy}
            className="inline-flex items-center gap-1 text-ink-soft hover:text-danger"
            onClick={async () => {
              if (!window.confirm(`Delete ${item.filename}? This can't be undone.`)) return;
              setBusy(true);
              const res = await postJson(`/api/admin/media/${item.id}`, undefined, "DELETE");
              setBusy(false);
              if (!res.ok) return setNote(res.error);
              router.refresh();
            }}
          >
            <Trash2 className="size-3" aria-hidden /> Delete
          </button>
        </div>
        {note && <p className="mt-2 text-ink-soft">{note}</p>}
      </div>
    </li>
  );
}
