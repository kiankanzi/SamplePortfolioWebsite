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
export function CatalogFilters({ brands, categories, total, fixed = {}, children }) {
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

  const clearAll = () => update({ brand: "", collection: "", movement: "", price: "" });

  // The same facets feed the desktop sidebar and the mobile drawer.
  const facets = (
    <div className="space-y-9">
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
  );

  return (
    <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[16rem_minmax(0,1fr)] xl:gap-16">
      <aside aria-label="Filters" className="hidden lg:block">
        <div className="sticky top-[calc(var(--header-h)+1.5rem)] max-h-[calc(100svh-var(--header-h)-3rem)] overflow-y-auto pb-6 pr-3 no-scrollbar" data-lenis-prevent>
          <div className="mb-7 flex items-baseline justify-between">
            <h2 className="font-display text-xl font-medium">Filter</h2>
            {activeCount > 0 && (
              <button type="button" onClick={clearAll} className="link text-sm text-stone hover:text-ink">
                Clear all
              </button>
            )}
          </div>
          {facets}
        </div>
      </aside>

      <div className="min-w-0">
        <div className="border-b border-line pb-5 lg:pt-1">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="num text-[0.9375rem] text-ink-soft" aria-live="polite">
              <span className={pending ? "opacity-50" : ""}>{total}</span> {total === 1 ? "watch" : "watches"}
            </p>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-3 text-sm text-stone">
                <span className="max-sm:sr-only">Sort by</span>
                <select
                  value={current.sort}
                  onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })}
                  className="h-10 min-w-40 cursor-pointer rounded-sm border border-line-strong bg-field px-3 text-sm text-ink outline-none focus-visible:border-ink"
                >
                  {Object.entries(SORTS).map(([k, s]) => (
                    <option key={k} value={k}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" onClick={() => setOpen(true)} className="btn btn-outline btn-sm lg:hidden" aria-haspopup="dialog" aria-expanded={open}>
                <SlidersHorizontal className="size-3.5" aria-hidden /> Filter{activeCount ? ` (${activeCount})` : ""}
              </button>
            </div>
          </div>
          {chips.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Active filters">
              {chips.map((c) => (
                <li key={`${c.key}-${c.value}`}>
                  <button
                    type="button"
                    onClick={() => (c.key === "price" ? update({ price: "" }) : toggle(c.key, c.value))}
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-field px-3.5 py-1.5 text-sm text-ink-soft transition-colors hover:border-ink hover:text-ink"
                  >
                    {c.label}
                    <X className="size-3" aria-hidden />
                    <span className="sr-only">Remove filter</span>
                  </button>
                </li>
              ))}
              {activeCount > 1 && (
                <li>
                  <button type="button" onClick={clearAll} className="link px-1 py-1.5 text-sm text-stone hover:text-ink">
                    Clear all
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
        <div className={`mt-10 transition-opacity duration-300 ${pending ? "opacity-50" : ""}`}>{children}</div>
      </div>

      <div
        className={`fixed inset-0 z-[70] transition-[visibility] duration-500 lg:hidden ${open ? "visible" : "invisible"}`}
        role="dialog"
        aria-modal="true"
        aria-label="Filter the watches"
        aria-hidden={!open}
      >
        <button type="button" tabIndex={-1} aria-label="Close" onClick={() => setOpen(false)} className={`absolute inset-0 bg-ink/35 backdrop-blur-[2px] transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`} />
        <div
          ref={panel}
          className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-float transition-transform duration-700 ease-[var(--ease-lux)] ${open ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-4">
            <p className="font-display text-xl font-medium">Filter</p>
            <button type="button" onClick={() => setOpen(false)} className="-mr-2 grid size-11 place-items-center text-ink-soft hover:text-ink" aria-label="Close">
              <X className="size-5" strokeWidth={1.4} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-6 py-8" data-lenis-prevent>
            {facets}
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-line px-6 py-4">
            <button type="button" className="btn btn-outline" onClick={clearAll}>
              Clear all
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
              {pending ? "Updating…" : `Show ${total} ${total === 1 ? "watch" : "watches"}`}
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
      <legend className="mb-3 font-display text-base font-medium text-ink">{title}</legend>
      <div className="grid gap-0.5">{children}</div>
    </fieldset>
  );
}

function Check({ label, count, checked, onChange, type = "checkbox", name }) {
  return (
    <label className="group flex min-h-9 cursor-pointer items-center gap-3 text-[0.9375rem] text-ink-soft hover:text-ink">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`grid size-[1.125rem] shrink-0 place-items-center border bg-field transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brass ${
          type === "radio" ? "rounded-full" : "rounded-[2px]"
        } ${checked ? "border-ink bg-ink" : "border-line-strong group-hover:border-ink-soft"}`}
      >
        {checked && <span className={`bg-paper ${type === "radio" ? "size-1.5 rounded-full" : "size-2 rounded-[1px]"}`} />}
      </span>
      <span className={checked ? "font-medium text-ink" : ""}>{label}</span>
      {count != null && <span className="num ml-auto text-sm text-stone">{count}</span>}
    </label>
  );
}
