"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";

// Choose which watch the viewer shows; the choice lives in ?watch= so it can be shared.
export function WatchPicker({ products, current }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const groups = products.reduce((acc, p) => {
    (acc[p.brand.name] ??= []).push(p);
    return acc;
  }, {});
  return (
    <label className="flex w-full min-w-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center sm:gap-4">
      <span className="eyebrow text-stone">Watch</span>
      <select
        value={current}
        onChange={(e) => start(() => router.replace(`${pathname}?watch=${e.target.value}`, { scroll: false }))}
        className={`input truncate font-display text-lg sm:w-auto sm:max-w-md ${pending ? "opacity-50" : ""}`}
      >
        {Object.entries(groups).map(([brand, list]) => (
          <optgroup key={brand} label={brand} className="bg-paper">
            {list.map((p) => (
              <option key={p.slug} value={p.slug} className="bg-paper font-sans text-base">
                {brand} {p.name}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
    </label>
  );
}
