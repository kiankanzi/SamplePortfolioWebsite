"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";
import { SORTS } from "@/services/catalog-constants";
import { PRICE_BANDS } from "@/lib/catalog-query";
import { MOVEMENT_LABELS } from "@/lib/format";

const MOVEMENT_SLUGS = { AUTOMATIC: "automatic", MANUAL: "manual", QUARTZ: "quartz", SPRING_DRIVE: "spring-drive" };

/*
  Filter and sort controls for any product listing. State lives in the URL, so results are
  shareable, crawlable and work with the back button. `fixed` hides the facet a page is
  already about (the maison on a brand page, the collection on a collection page).
*/
export function CatalogFilters({ brands, categories, total, fixed = {} }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [open, setOpen] = useState(false);
  const [pending, start] = useTransition();
  const panel = useRef(null);

  const values = (key) => (params.get(key) || "").split(",").filter(Boolean);
  const current = {
    brand: values("brand"),
    collection: values("collection"),
    movement: values("movement"),
    price: params.get("price") || "",
    sort: params.get("sort") || "featured",
  };

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      const value = Array.isArray(v) ? v.join(",") : v;
      if (value) next.set(k, value);
      else next.delete(k);
    }
    next.delete("page");
    const qs = next.toString();
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const toggle = (key, value) => {
    const list = current[key];
    update({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    panel.current?.querySelector("input,button")?.focus();
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const chips = [
    ...current.brand.map((v) => ({ key: "brand", value: v, label: brands.find((b) => b.slug === v)?.name ?? v })),
    ...current.collection.map((v) => ({ key: "collection", value: v, label: categories.find((c) => c.slug === v)?.name ?? v })),
    ...current.movement.map((v) => ({
      key: "movement",
      value: v,
      label: MOVEMENT_LABELS[Object.keys(MOVEMENT_SLUGS).find((k) => MOVEMENT_SLUGS[k] === v)] ?? v,
    })),
    ...(current.price ? [{ key: "price", value: current.price, label: PRICE_BANDS.find((b) => b.id === current.price)?.label }] : []),
  ];
  const activeCount = chips.length;

  return (
    <div className="border-y border-line">
      <div className="flex min-h-16 flex-wrap items-center gap-x-6 gap-y-3 py-3">
        <p className="num text-sm text-ivory-dim" aria-live="polite">
          <span className={pending ? "opacity-50" : ""}>{total}</span> {total === 1 ? "watch" : "watches"}
        </p>
        <ul className="flex flex-1 flex-wrap gap-2" aria-label="Active filters">
          {chips.map((c) => (
            <li key={`${c.key}-${c.value}`}>
              <button
                type="button"
                onClick={() => (c.key === "price" ? update({ price: "" }) : toggle(c.key, c.value))}
                className="inline-flex items-center gap-2 border border-line-strong px-3 py-1.5 text-xs text-ivory-dim hover:border-ivory hover:text-ivory"
              >
                {c.label}
                <X className="size-3" aria-hidden />
                <span className="sr-only">Remove filter</span>
              </button>
            </li>
          ))}
          {activeCount > 1 && (
            <li>
              <button type="button" onClick={() => update({ brand: "", collection: "", movement: "", price: "" })} className="link px-1 py-1.5 text-xs text-muted hover:text-ivory">
                Clear all
              </button>
            </li>
          )}
        </ul>
        <div className="flex items-center gap-5">
          <label className="flex items-center gap-2">
            <span className="eyebrow text-muted max-sm:sr-only">Sort</span>
            <select
              value={current.sort}
              onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })}
              className="h-10 cursor-pointer appearance-none border-b border-line-strong bg-transparent pr-2 text-sm text-ivory outline-none focus-visible:border-gold"
            >
              {Object.entries(SORTS).map(([k, s]) => (
                <option key={k} value={k} className="bg-obsidian">
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <button type="button" onClick={() => setOpen(true)} className="btn btn-outline btn-sm" aria-haspopup="dialog" aria-expanded={open}>
            <SlidersHorizontal className="size-3.5" aria-hidden /> Refine{activeCount ? ` (${activeCount})` : ""}
          </button>
        </div>
      </div>

      <div
        className={`fixed inset-0 z-[70] transition-[visibility] duration-500 ${open ? "visible" : "invisible"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Refine the selection"
        aria-hidden={!open}
      >
        <button type="button" tabIndex={-1} aria-label="Close" onClick={() => setOpen(false)} className={`absolute inset-0 bg-ink/80 transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} />
        <div
          ref={panel}
          className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-obsidian transition-transform duration-700 ease-[var(--ease-lux)] ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-5">
            <p className="eyebrow">Refine</p>
            <button type="button" onClick={() => setOpen(false)} className="-m-2 grid size-11 place-items-center text-ivory-dim hover:text-ivory" aria-label="Close">
              <X className="size-5" strokeWidth={1.4} />
            </button>
          </div>
          <div className="flex-1 space-y-10 overflow-y-auto px-6 py-8" data-lenis-prevent>
            {!fixed.brand && (
              <Group title="Maison">
                {brands.map((b) => (
                  <Check key={b.slug} label={b.name} count={b.productCount} checked={current.brand.includes(b.slug)} onChange={() => toggle("brand", b.slug)} />
                ))}
              </Group>
            )}
            {!fixed.category && (
              <Group title="Collection">
                {categories.map((c) => (
                  <Check key={c.slug} label={c.name} checked={current.collection.includes(c.slug)} onChange={() => toggle("collection", c.slug)} />
                ))}
              </Group>
            )}
            <Group title="Movement">
              {Object.entries(MOVEMENT_SLUGS).map(([k, slug]) => (
                <Check key={k} label={MOVEMENT_LABELS[k]} checked={current.movement.includes(slug)} onChange={() => toggle("movement", slug)} />
              ))}
            </Group>
            <Group title="Price">
              <Check type="radio" name="price" label="Any price" checked={!current.price} onChange={() => update({ price: "" })} />
              {PRICE_BANDS.map((b) => (
                <Check key={b.id} type="radio" name="price" label={b.label} checked={current.price === b.id} onChange={() => update({ price: b.id })} />
              ))}
            </Group>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-line px-6 py-5">
            <button type="button" className="btn btn-outline" onClick={() => update({ brand: "", collection: "", movement: "", price: "" })}>
              Clear
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
              {pending ? "Updating…" : `Show ${total}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Group({ title, children }) {
  return (
    <fieldset>
      <legend className="eyebrow mb-4 text-muted">{title}</legend>
      <div className="grid gap-1">{children}</div>
    </fieldset>
  );
}

function Check({ label, count, checked, onChange, type = "checkbox", name }) {
  return (
    <label className="group flex min-h-10 cursor-pointer items-center gap-3 text-sm text-ivory-dim hover:text-ivory">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`grid size-4 shrink-0 place-items-center border transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold ${
          type === "radio" ? "rounded-full" : ""
        } ${checked ? "border-gold" : "border-line-strong group-hover:border-ivory-dim"}`}
      >
        {checked && <span className={`size-2 bg-gold ${type === "radio" ? "rounded-full" : ""}`} />}
      </span>
      <span className={checked ? "text-ivory" : ""}>{label}</span>
      {count != null && <span className="num ml-auto text-xs text-muted">{count}</span>}
    </label>
  );
}
