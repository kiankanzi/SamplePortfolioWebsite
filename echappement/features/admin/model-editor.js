"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client-fetch";
import { PARTS } from "@/features/watch3d/parts";
import { MediaPicker } from "./media-picker";
import { SaveLine, useSubmit } from "./use-submit";

const MIN_PARTS = 3;

/*
  A 3D model is an uploaded GLB/GLTF plus a part map: which node in the file is the crystal,
  the bezel, the movement… Only a model with at least three mapped parts can be exploded;
  otherwise the store keeps using the procedural watch for the anatomy views.
*/
export function ModelEditor({ model, products }) {
  const router = useRouter();
  const { busy, error, message, fields, submit } = useSubmit();
  const [file, setFile] = useState(model ? { id: model.mediaId, filename: model.filename } : null);
  const [picking, setPicking] = useState(false);
  const [name, setName] = useState(model?.name ?? "");
  const [scale, setScale] = useState(model?.scale ?? 1);
  const [notes, setNotes] = useState(model?.notes ?? "");
  const [partMap, setPartMap] = useState(model?.partMap ?? {});
  const [chosen, setChosen] = useState(new Set(model?.productIds ?? []));
  const [filter, setFilter] = useState("");
  const [deleting, setDeleting] = useState(false);

  const mapped = Object.values(partMap).filter(Boolean).length;
  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? products.filter((p) => `${p.brand} ${p.name}`.toLowerCase().includes(q)) : products;
  }, [filter, products]);

  async function onSubmit(e) {
    e.preventDefault();
    const body = {
      name,
      scale: Number(scale),
      notes,
      productIds: [...chosen],
      partMap: Object.fromEntries(Object.entries(partMap).filter(([, v]) => v)),
    };
    if (!model) {
      const res = await submit("/api/admin/models", { ...body, mediaId: file?.id ?? "" }, "POST", "Model added. Now map its parts.");
      if (res) router.replace(`/admin/models/${res.id}`);
      return;
    }
    if (await submit(`/api/admin/models/${model.id}`, body, "PATCH", "Saved.")) router.refresh();
  }

  async function onDelete() {
    if (!window.confirm("Delete this model? Watches using it go back to the procedural model. The file stays in the media library.")) return;
    setDeleting(true);
    const res = await postJson(`/api/admin/models/${model.id}`, undefined, "DELETE");
    setDeleting(false);
    if (res.ok) {
      router.replace("/admin/models");
      router.refresh();
    }
  }

  const toggle = (id) =>
    setChosen((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-12">
      <section className="grid gap-7 md:grid-cols-2">
        <div className="grid content-start gap-1">
          <label htmlFor="m-name" className="text-xs text-stone">
            Name
          </label>
          <input id="m-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className="input-box h-10 text-sm" aria-invalid={fields.name ? true : undefined} />
          {fields.name && <p className="field-error">{fields.name}</p>}
        </div>
        <div className="grid content-start gap-1">
          <span className="text-xs text-stone">File</span>
          {model ? (
            <p className="py-2 text-sm text-ink-soft">
              {model.filename} · {model.format.toUpperCase()}
            </p>
          ) : (
            <div className="flex items-center gap-4">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setPicking(true)}>
                {file ? "Change file" : "Choose a GLB or GLTF"}
              </button>
              {file && <span className="truncate text-sm text-ink-soft">{file.filename}</span>}
            </div>
          )}
          {fields.mediaId && <p className="field-error">{fields.mediaId}</p>}
          <MediaPicker
            kind="MODEL"
            open={picking}
            onClose={() => setPicking(false)}
            onPick={(m) => {
              setFile(m);
              if (!name) setName(m.filename.replace(/\.(glb|gltf)$/i, ""));
              setPicking(false);
            }}
          />
        </div>
        <div className="grid content-start gap-1">
          <label htmlFor="m-scale" className="text-xs text-stone">
            Scale
          </label>
          <input id="m-scale" type="number" step="0.05" min="0.1" max="10" value={scale} onChange={(e) => setScale(e.target.value)} className="input-box h-10 !w-32 text-sm" />
          <p className="text-xs text-stone">1 means the file is modelled in centimetres (1 unit = 10 mm).</p>
        </div>
        <div className="grid content-start gap-1">
          <label htmlFor="m-notes" className="text-xs text-stone">
            Notes <span className="ml-2 text-stone">optional</span>
          </label>
          <textarea id="m-notes" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={3} className="input-box text-sm" />
        </div>
      </section>

      {model && (
        <section>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="eyebrow text-stone">Part map</h2>
            <p className={`text-xs ${mapped >= MIN_PARTS ? "text-success" : "text-brass"}`}>
              {mapped} of {PARTS.length} parts mapped ·{" "}
              {mapped >= MIN_PARTS ? "the exploded view will use this model" : `map at least ${MIN_PARTS} for the exploded view`}
            </p>
          </div>
          {model.nodeNames.length ? (
            <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">
              {PARTS.map((p) => (
                <label key={p.key} className="grid grid-cols-[9rem_1fr] items-center gap-4 text-sm">
                  <span>{p.name}</span>
                  <select
                    value={partMap[p.key] ?? ""}
                    onChange={(e) => setPartMap((m) => ({ ...m, [p.key]: e.target.value }))}
                    className="input-box h-9 bg-paper px-2 text-xs text-ink"
                  >
                    <option value="">Not in this file</option>
                    {model.nodeNames.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          ) : (
            <p className="rounded-tile border border-dashed border-line-strong px-5 py-6 text-sm text-ink-soft">
              This file has no named nodes, so its parts can&apos;t be told apart. It will be shown whole on product pages, and the anatomy views keep the procedural watch.
            </p>
          )}
        </section>
      )}

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <h2 className="eyebrow text-stone">Used by {chosen.size} {chosen.size === 1 ? "watch" : "watches"}</h2>
          <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter watches" className="input-box h-9 !w-64 text-sm" aria-label="Filter watches" />
        </div>
        <ul className="grid max-h-80 gap-x-8 overflow-y-auto rounded-tile border border-line p-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id}>
              <label className="flex items-center gap-3 py-1.5 text-sm">
                <input type="checkbox" checked={chosen.has(p.id)} onChange={() => toggle(p.id)} className="size-4 accent-[var(--color-brass)]" />
                <span className="truncate">
                  <span className="text-stone">{p.brand}</span> {p.name}
                </span>
              </label>
            </li>
          ))}
        </ul>
      </section>

      <SaveLine
        busy={busy}
        error={error}
        message={message}
        label={model ? "Save" : "Add model"}
        extra={
          model ? (
            <button type="button" onClick={onDelete} disabled={deleting} className="link ml-auto text-sm text-ink-soft hover:text-danger">
              {deleting ? "Deleting…" : "Delete"}
            </button>
          ) : null
        }
      />
    </form>
  );
}
