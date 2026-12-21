"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client-fetch";
import { ImageField } from "./media-picker";
import { SaveLine, useSubmit } from "./use-submit";

/*
  A declarative editor for flat records (brands, categories, settings).
  fields: [{ name, label, type: text|textarea|number|checkbox|color|image|select|email|url, options, required, hint, span }]
*/
export function ResourceForm({ fields, initial = {}, url, method = "POST", redirect, deleteUrl, deleteNote, columns = 2 }) {
  const router = useRouter();
  const { busy, error, message, fields: errors, submit } = useSubmit();
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.name, initial[f.name] ?? (f.type === "checkbox" ? false : "")])));
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const set = (name, v) => setValues((s) => ({ ...s, [name]: v }));

  async function onSubmit(e) {
    e.preventDefault();
    const body = Object.fromEntries(
      fields.map((f) => {
        const v = values[f.name];
        if (f.type === "number") return [f.name, v === "" || v === null ? undefined : Number(v)];
        return [f.name, v ?? ""];
      }),
    );
    const res = await submit(url, body, method, "Saved.");
    if (!res) return;
    if (redirect) router.replace(redirect(res));
    router.refresh();
  }

  async function onDelete() {
    if (!window.confirm(deleteNote ?? "Delete this record? This can't be undone.")) return;
    setDeleting(true);
    const res = await postJson(deleteUrl, undefined, "DELETE");
    setDeleting(false);
    if (!res.ok) return setDeleteError(res.error);
    router.back();
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className={`grid gap-x-8 gap-y-7 ${columns === 2 ? "md:grid-cols-2" : ""}`}>
        {fields.map((f) => {
          const err = errors[f.name];
          const span = f.span === "full" || f.type === "textarea" ? "md:col-span-2" : "";
          if (f.type === "image") {
            return (
              <div key={f.name} className={span}>
                <ImageField label={f.label} name={f.name} value={values[f.name]} onChange={(v) => set(f.name, v)} error={err} hint={f.hint} />
              </div>
            );
          }
          if (f.type === "checkbox") {
            return (
              <label key={f.name} className={`flex items-start gap-3 text-sm ${span}`}>
                <input type="checkbox" name={f.name} checked={Boolean(values[f.name])} onChange={(e) => set(f.name, e.target.checked)} className="mt-1 size-4 accent-[var(--color-gold)]" />
                <span>
                  {f.label}
                  {f.hint && <span className="mt-1 block text-xs text-muted">{f.hint}</span>}
                </span>
              </label>
            );
          }
          const common = {
            id: `rf-${f.name}`,
            name: f.name,
            value: values[f.name] ?? "",
            onChange: (e) => set(f.name, e.target.value),
            required: f.required,
            maxLength: f.max,
            "aria-invalid": err ? true : undefined,
            className: `input-box text-sm ${f.type === "textarea" ? "min-h-32" : "h-10"} ${f.type === "color" ? "!w-24 p-1" : ""}`,
          };
          return (
            <div key={f.name} className={`grid content-start gap-1 ${span}`}>
              <label htmlFor={common.id} className="text-xs text-muted">
                {f.label}
                {!f.required && f.type !== "color" && <span className="ml-2 text-graphite">optional</span>}
              </label>
              {f.type === "textarea" ? (
                <textarea {...common} rows={f.rows ?? 5} />
              ) : f.type === "select" ? (
                <select {...common} className={`${common.className} bg-obsidian`}>
                  {f.options.map(([v, l]) => (
                    <option key={v} value={v}>
                      {l}
                    </option>
                  ))}
                </select>
              ) : (
                <input {...common} type={f.type === "number" ? "number" : f.type === "color" ? "color" : f.type ?? "text"} step={f.step} min={f.min} />
              )}
              {err ? <p className="field-error">{err}</p> : f.hint ? <p className="text-xs text-muted">{f.hint}</p> : null}
            </div>
          );
        })}
      </div>
      <SaveLine
        busy={busy}
        error={error ?? deleteError}
        message={message}
        extra={
          deleteUrl ? (
            <button type="button" onClick={onDelete} disabled={deleting} className="link ml-auto text-sm text-ivory-dim hover:text-danger">
              {deleting ? "Deleting…" : "Delete"}
            </button>
          ) : null
        }
      />
    </form>
  );
}
