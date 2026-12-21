"use client";

import { useEffect, useRef, useState } from "react";
import { Box, X } from "lucide-react";
import { ACCEPT_IMAGES, ACCEPT_MODELS, uploadFile } from "./upload";

/*
  A dialog listing the media library (images or 3D files), with upload in place.
  onPick receives { id, url, filename, alt, kind }.
*/
export function MediaPicker({ open, onClose, onPick, kind = "IMAGE" }) {
  const dialog = useRef(null);
  const [state, setState] = useState({ items: [], page: 1, pages: 1, loading: false, error: null });
  const [uploading, setUploading] = useState(null);

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  async function load(page = 1) {
    setState((s) => ({ ...s, loading: true, error: null }));
    const res = await fetch(`/api/admin/media?kind=${kind}&page=${page}`).catch(() => null);
    const data = res?.ok ? await res.json() : null;
    if (!data) return setState((s) => ({ ...s, loading: false, error: "Couldn't load the library." }));
    setState({ items: page === 1 ? data.items : [...state.items, ...data.items], page: data.page, pages: data.pages, loading: false, error: null });
  }

  useEffect(() => {
    if (open) load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, kind]);

  async function upload(file) {
    setUploading(0);
    try {
      const done = await uploadFile(file, { onProgress: setUploading });
      setUploading(null);
      onPick({ id: done.id, url: done.url, filename: done.filename, kind: done.kind, alt: "" });
    } catch (e) {
      setUploading(null);
      setState((s) => ({ ...s, error: e.message }));
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}
      className="m-auto max-h-[85dvh] w-[min(56rem,94vw)] border border-line-strong bg-obsidian p-0 text-ivory backdrop:bg-black/70"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
        <h2 className="font-display text-2xl">{kind === "MODEL" ? "Choose a 3D file" : "Choose an image"}</h2>
        <button type="button" onClick={onClose} className="grid size-10 place-items-center text-ivory-dim hover:text-ivory" aria-label="Close">
          <X className="size-5" />
        </button>
      </div>
      <div className="max-h-[calc(85dvh-8rem)] overflow-y-auto p-5">
        <label className="btn btn-outline btn-sm mb-5 cursor-pointer">
          {uploading !== null ? `Uploading ${Math.round(uploading * 100)}%` : "Upload new"}
          <input type="file" hidden accept={kind === "MODEL" ? ACCEPT_MODELS : ACCEPT_IMAGES} disabled={uploading !== null} onChange={(e) => e.target.files[0] && upload(e.target.files[0])} />
        </label>
        {state.error && <p className="mb-4 text-sm text-danger">{state.error}</p>}
        {state.items.length === 0 && !state.loading ? (
          <p className="py-10 text-center text-sm text-muted">The library is empty. Upload a file to begin.</p>
        ) : (
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {state.items.map((m) => (
              <li key={m.id}>
                <button type="button" onClick={() => onPick(m)} className="group block w-full text-left">
                  <span className="grid aspect-square place-items-center border border-line bg-surface group-hover:border-gold">
                    {m.kind === "IMAGE" ? (
                      // eslint-disable-next-line @next/next/no-img-element -- small library thumbnails
                      <img src={m.url} alt="" loading="lazy" className="size-full object-contain" />
                    ) : (
                      <Box className="size-8 text-muted" strokeWidth={1} aria-hidden />
                    )}
                  </span>
                  <span className="mt-1 block truncate text-xs text-ivory-dim">{m.filename}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {state.page < state.pages && (
          <button type="button" className="btn btn-outline btn-sm mt-6" disabled={state.loading} onClick={() => load(state.page + 1)}>
            {state.loading ? "Loading…" : "Load more"}
          </button>
        )}
      </div>
    </dialog>
  );
}

// A path field with a thumbnail and a library button.
export function ImageField({ label, name, value, onChange, error, hint }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-2">
      <span className="text-xs text-muted">{label}</span>
      <div className="flex items-start gap-3">
        <span className="relative grid size-16 shrink-0 place-items-center overflow-hidden border border-line bg-surface">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element -- preview of an arbitrary local path
            <img src={value} alt="" className="absolute inset-0 size-full object-contain" />
          ) : null}
        </span>
        <div className="grid min-w-0 flex-1 gap-2">
          <input name={name} value={value ?? ""} onChange={(e) => onChange(e.target.value)} className="input-box h-10 text-sm" placeholder="/media/… or /products/…" aria-invalid={error ? true : undefined} />
          <div className="flex gap-3 text-xs">
            <button type="button" className="link text-ivory-dim hover:text-ivory" onClick={() => setOpen(true)}>
              Choose from library
            </button>
            {value && (
              <button type="button" className="link text-ivory-dim hover:text-ivory" onClick={() => onChange("")}>
                Clear
              </button>
            )}
          </div>
        </div>
      </div>
      {error ? <p className="field-error">{error}</p> : hint ? <p className="text-xs text-muted">{hint}</p> : null}
      <MediaPicker
        open={open}
        onClose={() => setOpen(false)}
        onPick={(m) => {
          onChange(m.url);
          setOpen(false);
        }}
      />
    </div>
  );
}
