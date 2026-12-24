"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { postJson } from "@/lib/client-fetch";
import { BEZELS, CASE_METALS, DIAL_FINISHES, HANDS, INDICES, SHAPES, STRAPS } from "@/features/watch3d/appearance";
import { ImageField, MediaPicker } from "./media-picker";
import { SaveLine, useSubmit } from "./use-submit";

const WatchStage = dynamic(() => import("@/features/watch3d/watch-stage").then((m) => m.WatchStage), { ssr: false, loading: () => null });

const MOVEMENT = [
  ["AUTOMATIC", "Automatic"],
  ["MANUAL", "Hand-wound"],
  ["QUARTZ", "Quartz"],
  ["SPRING_DRIVE", "Spring Drive"],
];
const AVAILABILITY = [
  ["IN_STOCK", "In stock"],
  ["LOW_STOCK", "Last pieces"],
  ["ON_REQUEST", "On request (enquiry only)"],
  ["SOLD_OUT", "Sold out"],
];
const STATUS = [
  ["DRAFT", "Draft (hidden)"],
  ["PUBLISHED", "Published"],
  ["ARCHIVED", "Archived (hidden)"],
];
const label = (v) => v.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
const slugify = (s) =>
  s
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

function Section({ title, children, aside }) {
  return (
    <section className="grid gap-6 border-t border-line pt-8 first:border-t-0 first:pt-0 lg:grid-cols-[13rem_1fr] lg:gap-10">
      <div>
        <h2 className="eyebrow text-stone">{title}</h2>
        {aside && <p className="mt-3 text-xs leading-relaxed text-stone">{aside}</p>}
      </div>
      <div className="grid gap-x-8 gap-y-6 md:grid-cols-2">{children}</div>
    </section>
  );
}

function Input({ label: text, error, hint, full, optional, children, id }) {
  return (
    <div className={`grid content-start gap-1 ${full ? "md:col-span-2" : ""}`}>
      <label htmlFor={id} className="text-xs text-stone">
        {text}
        {optional && <span className="ml-2 text-stone/70">(optional)</span>}
      </label>
      {children}
      {error ? <p className="field-error">{error}</p> : hint ? <p className="text-xs text-stone">{hint}</p> : null}
    </div>
  );
}

export function ProductEditor({ id, initial, options }) {
  const router = useRouter();
  const { busy, error, message, fields: errors, submit } = useSubmit();
  const [v, setV] = useState({ ...initial, price: (initial.priceCents / 100).toString(), functionsText: initial.functions.join(", ") });
  const [slugTouched, setSlugTouched] = useState(Boolean(id));
  const [picking, setPicking] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);
  const [preview, setPreview] = useState(false);

  const set = (k, val) => setV((s) => ({ ...s, [k]: val }));
  const setA = (k, val) => setV((s) => ({ ...s, appearance: { ...s.appearance, [k]: val } }));
  const text = (k, extra = {}) => ({ id: `p-${k}`, value: v[k] ?? "", onChange: (e) => set(k, e.target.value), className: "input-box h-10 text-sm", "aria-invalid": errors[k] ? true : undefined, ...extra });
  const appearance = useMemo(() => v.appearance, [v.appearance]);

  async function onSubmit(e) {
    e.preventDefault();
    const body = {
      ...Object.fromEntries(Object.entries(v).filter(([k]) => !["price", "functionsText"].includes(k))),
      priceCents: Math.round(Number(String(v.price).replace(/[^0-9.]/g, "")) * 100),
      functions: v.functionsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      model3dId: v.model3dId || "",
    };
    const res = await submit(id ? `/api/admin/products/${id}` : "/api/admin/products", body, id ? "PATCH" : "POST", "Saved. The store is updated.");
    if (!res) return;
    if (!id) router.replace(`/admin/products/${res.id}`);
    router.refresh();
  }

  async function onDelete() {
    if (!window.confirm("Delete this product? If it appears in any order it will be archived instead.")) return;
    setDeleting(true);
    const res = await postJson(`/api/admin/products/${id}`, undefined, "DELETE");
    setDeleting(false);
    if (!res.ok) return setDeleteError(res.error);
    router.replace("/admin/products");
    router.refresh();
  }

  const moveImage = (i, d) =>
    setV((s) => {
      const g = [...s.gallery];
      const j = i + d;
      if (j < 0 || j >= g.length) return s;
      [g[i], g[j]] = [g[j], g[i]];
      return { ...s, gallery: g };
    });

  const galleryError = Object.entries(errors).find(([k]) => k.startsWith("gallery"))?.[1];
  const appearanceError = Object.entries(errors).find(([k]) => k.startsWith("appearance"))?.[1];

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10">
      <Section title="Identity">
        <Input label="Name" id="p-name" error={errors.name}>
          <input
            {...text("name")}
            maxLength={160}
            onChange={(e) => {
              set("name", e.target.value);
              if (!slugTouched) set("slug", slugify(e.target.value));
            }}
          />
        </Input>
        <Input label="URL slug" id="p-slug" error={errors.slug} hint="Used in /watches/<slug>.">
          <input
            {...text("slug")}
            maxLength={120}
            onChange={(e) => {
              setSlugTouched(true);
              set("slug", e.target.value);
            }}
          />
        </Input>
        <Input label="Brand" id="p-brandId" error={errors.brandId}>
          <select {...text("brandId")} className="input-box h-10 bg-paper text-sm">
            {options.brands.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </Input>
        <Input label="Reference" id="p-reference" error={errors.reference}>
          <input {...text("reference")} maxLength={60} />
        </Input>
        <Input label="SKU" id="p-sku" error={errors.sku} hint="Capitals, numbers and hyphens.">
          <input {...text("sku")} maxLength={40} onChange={(e) => set("sku", e.target.value.toUpperCase())} />
        </Input>
        <Input label="Introduced" id="p-releaseYear" error={errors.releaseYear}>
          <input {...text("releaseYear")} type="number" min={1800} max={2100} />
        </Input>
        <Input label="Tagline" id="p-tagline" error={errors.tagline} full>
          <input {...text("tagline")} maxLength={200} />
        </Input>
        <Input label="Description" id="p-description" error={errors.description} full hint="Paragraphs separated by a blank line.">
          <textarea {...text("description")} className="input-box min-h-40 text-sm" maxLength={6000} rows={7} />
        </Input>
        <fieldset className="md:col-span-2">
          <legend className="text-xs text-stone">Collections</legend>
          <div className="mt-3 flex flex-wrap gap-x-6 gap-y-3">
            {options.categories.map((c) => (
              <label key={c.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="size-4 accent-[var(--color-brass)]"
                  checked={v.categoryIds.includes(c.id)}
                  onChange={(e) => set("categoryIds", e.target.checked ? [...v.categoryIds, c.id] : v.categoryIds.filter((x) => x !== c.id))}
                />
                {c.name}
              </label>
            ))}
          </div>
        </fieldset>
      </Section>

      <Section title="Sale" aside="On request and sold-out watches can't be added to the bag; clients are invited to enquire instead.">
        <Input label="Price (USD)" id="p-price" error={errors.priceCents}>
          <input {...text("price")} inputMode="decimal" />
        </Input>
        <Input label="Stock" id="p-stock" error={errors.stock} hint="Availability follows stock automatically after each order.">
          <input {...text("stock")} type="number" min={0} />
        </Input>
        <Input label="Availability" id="p-availability" error={errors.availability}>
          <select {...text("availability")} className="input-box h-10 bg-paper text-sm">
            {AVAILABILITY.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Input>
        <Input label="Status" id="p-status" error={errors.status}>
          <select {...text("status")} className="input-box h-10 bg-paper text-sm">
            {STATUS.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Input>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={v.featured} onChange={(e) => set("featured", e.target.checked)} className="mt-1 size-4 accent-[var(--color-brass)]" />
          <span>Featured</span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" checked={v.isDemo} onChange={(e) => set("isDemo", e.target.checked)} className="mt-1 size-4 accent-[var(--color-brass)]" />
          <span>
            Demonstration price
            <span className="mt-1 block text-xs text-stone">Labels the price as fictional on the product page.</span>
          </span>
        </label>
      </Section>

      <Section title="Specification">
        <Input label="Movement" id="p-movementType" error={errors.movementType}>
          <select {...text("movementType")} className="input-box h-10 bg-paper text-sm">
            {MOVEMENT.map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </Input>
        <Input label="Calibre" id="p-calibre" error={errors.calibre}>
          <input {...text("calibre")} maxLength={80} />
        </Input>
        <Input label="Case material" id="p-caseMaterial" error={errors.caseMaterial}>
          <input {...text("caseMaterial")} maxLength={80} />
        </Input>
        <Input label="Crystal" id="p-crystal" error={errors.crystal}>
          <input {...text("crystal")} maxLength={80} />
        </Input>
        <Input label="Diameter (mm)" id="p-caseDiameterMm" error={errors.caseDiameterMm}>
          <input {...text("caseDiameterMm")} type="number" step="0.1" min={20} max={60} />
        </Input>
        <Input label="Thickness (mm)" id="p-caseThicknessMm" error={errors.caseThicknessMm}>
          <input {...text("caseThicknessMm")} type="number" step="0.1" min={2} max={30} />
        </Input>
        <Input label="Dial" id="p-dialColor" error={errors.dialColor}>
          <input {...text("dialColor")} maxLength={80} />
        </Input>
        <Input label="Strap or bracelet" id="p-strapMaterial" error={errors.strapMaterial}>
          <input {...text("strapMaterial")} maxLength={80} />
        </Input>
        <Input label="Water resistance (m)" id="p-waterResistanceM" error={errors.waterResistanceM}>
          <input {...text("waterResistanceM")} type="number" min={0} />
        </Input>
        <Input label="Power reserve (hours)" id="p-powerReserveHours" error={errors.powerReserveHours} optional>
          <input {...text("powerReserveHours")} value={v.powerReserveHours ?? ""} type="number" min={0} />
        </Input>
        <Input label="Frequency (vph)" id="p-frequencyVph" error={errors.frequencyVph} optional>
          <input {...text("frequencyVph")} value={v.frequencyVph ?? ""} type="number" min={0} />
        </Input>
        <Input label="Jewels" id="p-jewels" error={errors.jewels} optional>
          <input {...text("jewels")} value={v.jewels ?? ""} type="number" min={0} />
        </Input>
        <Input label="Functions" id="p-functionsText" error={errors.functions} full hint="Separated by commas.">
          <input {...text("functionsText")} />
        </Input>
      </Section>

      <Section title="Images" aside="The first image leads the gallery. Seeded watches use studio renders from /products; upload your own photography to the media library.">
        <div className="md:col-span-2">
          <ImageField label="Main image" name="mainImage" value={v.mainImage} onChange={(val) => set("mainImage", val)} error={errors.mainImage} hint="Used on cards and as the first view. Empty uses the first gallery image." />
        </div>
        <div className="grid gap-3 md:col-span-2">
          <span className="text-xs text-stone">Gallery</span>
          {v.gallery.length === 0 && <p className="text-sm text-stone">No gallery images.</p>}
          <ul className="grid gap-3">
            {v.gallery.map((img, i) => (
              <li key={`${img.url}-${i}`} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3">
                <span className="relative size-14 overflow-hidden rounded-control border border-line bg-linen">
                  {/* eslint-disable-next-line @next/next/no-img-element -- admin thumbnail of an arbitrary local path */}
                  <img src={img.url} alt="" className="absolute inset-0 size-full object-contain" />
                </span>
                <input
                  value={img.alt}
                  onChange={(e) => set("gallery", v.gallery.map((g, j) => (j === i ? { ...g, alt: e.target.value } : g)))}
                  maxLength={200}
                  placeholder="Alt text: what the image shows"
                  aria-label={`Alt text for image ${i + 1}`}
                  className="input-box h-10 text-sm"
                />
                <span className="flex gap-1">
                  <button type="button" onClick={() => moveImage(i, -1)} disabled={i === 0} className="grid size-9 place-items-center text-ink-soft hover:text-ink disabled:opacity-30" aria-label="Move up">
                    <ArrowUp className="size-4" />
                  </button>
                  <button type="button" onClick={() => moveImage(i, 1)} disabled={i === v.gallery.length - 1} className="grid size-9 place-items-center text-ink-soft hover:text-ink disabled:opacity-30" aria-label="Move down">
                    <ArrowDown className="size-4" />
                  </button>
                  <button type="button" onClick={() => set("gallery", v.gallery.filter((_, j) => j !== i))} className="grid size-9 place-items-center text-ink-soft hover:text-danger" aria-label="Remove image">
                    <X className="size-4" />
                  </button>
                </span>
              </li>
            ))}
          </ul>
          {galleryError && <p className="field-error">{galleryError}</p>}
          <div>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setPicking(true)} disabled={v.gallery.length >= 12}>
              <Plus className="mr-2 size-4" aria-hidden /> Add image
            </button>
          </div>
          <MediaPicker
            open={picking}
            onClose={() => setPicking(false)}
            onPick={(m) => {
              set("gallery", [...v.gallery, { url: m.url, alt: m.alt || `${v.name} ` }]);
              setPicking(false);
            }}
          />
        </div>
      </Section>

      <Section title="3D appearance" aside="The procedural watch is built from these settings for the viewer, the exploded view and the studio renders. A mapped GLB model replaces it where chosen.">
        <div className="grid gap-x-6 gap-y-5 sm:grid-cols-2 md:col-span-2 xl:grid-cols-[1fr_1fr_20rem]">
          {[
            ["shape", SHAPES],
            ["case", Object.keys(CASE_METALS), (k) => CASE_METALS[k].label],
            ["bezel", BEZELS],
            ["dialFinish", DIAL_FINISHES],
            ["indices", INDICES],
            ["hands", HANDS],
            ["strap", STRAPS],
          ].map(([k, list, toLabel]) => (
            <label key={k} className="grid gap-1 text-xs text-stone">
              {label(k)}
              <select value={appearance[k]} onChange={(e) => setA(k, e.target.value)} className="input-box h-10 bg-paper text-sm text-ink">
                {list.map((o) => (
                  <option key={o} value={o}>
                    {toLabel ? toLabel(o) : label(o)}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <label className="grid gap-1 text-xs text-stone">
            Sub-dials
            <select value={appearance.subdials} onChange={(e) => setA("subdials", Number(e.target.value))} className="input-box h-10 bg-paper text-sm text-ink">
              {[0, 2, 3].map((n) => (
                <option key={n} value={n}>
                  {n || "None"}
                </option>
              ))}
            </select>
          </label>
          <div className="grid grid-cols-3 gap-3 sm:col-span-2 xl:col-span-2">
            {[
              ["dial", "Dial"],
              ["bezelColor", "Bezel"],
              ["handColor", "Hands"],
              ["accent", "Accent"],
              ["strapColor", "Strap"],
            ].map(([k, l]) => (
              <label key={k} className="grid gap-1 text-xs text-stone">
                {l}
                <input type="color" value={appearance[k] ?? "#000000"} onChange={(e) => setA(k, e.target.value)} className="input-box h-10 p-1" />
              </label>
            ))}
          </div>
          <div className="flex flex-wrap gap-6 text-sm sm:col-span-2">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={appearance.date} onChange={(e) => setA("date", e.target.checked)} className="size-4 accent-[var(--color-brass)]" />
              Date window
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={appearance.crownGuards} onChange={(e) => setA("crownGuards", e.target.checked)} className="size-4 accent-[var(--color-brass)]" />
              Crown guards
            </label>
          </div>
          <div className="row-span-4 hidden xl:col-start-3 xl:row-start-1 xl:block">
            <div className="relative aspect-[4/5] overflow-hidden rounded-tile border border-line bg-linen">
              {preview ? (
                <WatchStage mode="product" appearance={appearance} sizeMm={Number(v.caseDiameterMm) || 40} caption={MOVEMENT.find(([k]) => k === v.movementType)?.[1]} className="!absolute inset-0" />
              ) : (
                <button type="button" onClick={() => setPreview(true)} className="absolute inset-0 grid place-items-center text-sm text-ink-soft hover:text-ink">
                  Show live 3D preview
                </button>
              )}
            </div>
          </div>
          {appearanceError && <p className="field-error sm:col-span-2">{appearanceError}</p>}
        </div>
        <Input label="Uploaded 3D model" id="p-model3dId" error={errors.model3dId} full hint="Optional. Manage files in 3D models.">
          <select {...text("model3dId")} value={v.model3dId ?? ""} className="input-box h-10 bg-paper text-sm">
            <option value="">Procedural model (built from the settings above)</option>
            {options.models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </Input>
      </Section>

      <SaveLine
        busy={busy}
        error={error ?? deleteError}
        message={message}
        label={id ? "Save product" : "Create product"}
        extra={
          id ? (
            <button type="button" onClick={onDelete} disabled={deleting} className="link ml-auto text-sm text-ink-soft hover:text-danger">
              {deleting ? "Deleting…" : "Delete"}
            </button>
          ) : null
        }
      />
    </form>
  );
}
