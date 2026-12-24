"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, SlidersHorizontal, X } from "lucide-react";
import { SORTS } from "@/services/catalog-constants";
import { PRICE_BANDS } from "@/lib/catalog-query";
import { MOVEMENT_LABELS } from "@/lib/format";
import { useScrollLock } from "@/hooks/use-scroll-lock";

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
  const [asked, setAsked] = useState(false); // the drawer is built when it is first reached for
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

  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const id = setTimeout(() => panel.current?.querySelector("button")?.focus({ preventScroll: true }), 60);
    return () => {
      clearTimeout(id);
      document.removeEventListener("keydown", onKey);
      opener?.focus?.({ preventScroll: true });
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
    <div className="divide-y divide-line border-b border-line">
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
        <div className="sticky top-[calc(var(--header-h)+1.5rem)] max-h-[calc(100svh-var(--header-h)-3rem)] overflow-y-auto pb-6 pr-3 no-scrollbar">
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
              <span className={`transition-opacity ${pending ? "opacity-50" : ""}`}>{total}</span> {total === 1 ? "watch" : "watches"}
            </p>
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-3 text-sm text-stone">
                <span className="shrink-0 max-sm:sr-only">Sort by</span>
                <select
                  value={current.sort}
                  onChange={(e) => update({ sort: e.target.value === "featured" ? "" : e.target.value })}
                  className="input-box min-w-40 sm:text-sm"
                >
                  {Object.entries(SORTS).map(([k, s]) => (
                    <option key={k} value={k}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onPointerDown={() => setAsked(true)}
                onClick={() => {
                  setAsked(true);
                  setOpen(true);
                }}
                className="btn btn-outline btn-sm lg:hidden"
                aria-haspopup="dialog"
                aria-expanded={open}
              >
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
                    className="chip chip-filled animate-fade-in"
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
        <div className={`mt-10 transition-opacity duration-300 ${pending ? "opacity-40" : ""}`} aria-busy={pending || undefined}>{children}</div>
      </div>

      {asked && (
        <div
          className={`fixed inset-0 z-[70] transition-[visibility] duration-300 lg:hidden ${open ? "visible" : "invisible"}`}
          role="dialog"
          aria-modal="true"
          aria-label="Filter the watches"
          aria-hidden={!open}
          inert={!open}
        >
          <button type="button" tabIndex={-1} aria-label="Close" onClick={() => setOpen(false)} className={`absolute inset-0 bg-ink/35 transition-opacity duration-300 ease-soft starting:opacity-0 ${open ? "opacity-100" : "opacity-0"}`} />
          <div
            ref={panel}
            className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper shadow-float transition-transform duration-300 ease-lux starting:translate-x-full sm:rounded-l-panel ${open ? "translate-x-0" : "translate-x-full"}`}
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-4">
              <p className="font-display text-xl font-medium">Filter</p>
              <button type="button" onClick={() => setOpen(false)} className="icon-btn -mr-2" aria-label="Close">
                <X className="size-5" strokeWidth={1.4} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-2">
              {facets}
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-line px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
              <button type="button" className="btn btn-outline" onClick={clearAll}>
                Clear all
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setOpen(false)}>
                {pending ? "Updating…" : `Show ${total} ${total === 1 ? "watch" : "watches"}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// A facet that folds away. Open to begin with, so nothing is hidden until the visitor asks.
function Group({ title, children }) {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <fieldset className="py-1">
      <legend className="contents">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex min-h-12 w-full items-center justify-between font-display text-base font-medium text-ink transition-colors hover:text-brass"
        >
          {title}
          <ChevronDown className={`size-4 text-stone transition-transform duration-300 ease-lux ${open ? "rotate-180" : ""}`} strokeWidth={1.5} aria-hidden />
        </button>
      </legend>
      <div id={id} className="expand" data-open={open} inert={!open}>
        {/* The side padding keeps focus rings clear of the clipping edge. */}
        <div className="-mx-1 px-1">
          <div className="grid gap-0.5 pb-5 pt-1">{children}</div>
        </div>
      </div>
    </fieldset>
  );
}

function Check({ label, count, checked, onChange, type = "checkbox", name }) {
  return (
    <label className="group flex min-h-11 touch-manipulation cursor-pointer items-center gap-3 text-[0.9375rem] text-ink-soft transition-colors hover:text-ink lg:min-h-9">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        aria-hidden
        className={`grid size-[1.125rem] shrink-0 place-items-center border bg-field transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brass ${
          type === "radio" ? "rounded-full" : "rounded-[0.3125rem]"
        } ${checked ? "border-ink bg-ink" : "border-line-strong group-hover:border-ink-soft"}`}
      >
        <span className={`bg-paper transition-[opacity,scale] ease-lux ${type === "radio" ? "size-1.5 rounded-full" : "size-2 rounded-[0.125rem]"} ${checked ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
      </span>
      <span className={checked ? "text-ink" : ""}>{label}</span>
      {count != null && <span className="num ml-auto text-sm text-stone">{count}</span>}
    </label>
  );
}
