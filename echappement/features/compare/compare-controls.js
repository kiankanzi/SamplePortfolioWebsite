"use client";

import { useEffect, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { X } from "lucide-react";
import { setCompare, useCompareList, COMPARE_MAX } from "./compare-store";

// Three slots that pick the watches in the comparison. The URL is the source of truth;
// the saved list fills it when the page is opened without one.
export function CompareControls({ index, slugs }) {
  const router = useRouter();
  const pathname = usePathname();
  const saved = useCompareList();
  const [pending, start] = useTransition();

  const go = (list) => {
    const clean = [...new Set(list.filter(Boolean))].slice(0, COMPARE_MAX);
    setCompare(clean);
    start(() => router.replace(clean.length ? `${pathname}?w=${clean.join(",")}` : pathname, { scroll: false }));
  };

  useEffect(() => {
    if (!slugs.length && saved.length) go(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [saved.length]);

  return (
    <div className={`grid gap-4 sm:grid-cols-3 ${pending ? "opacity-60" : ""}`}>
      {Array.from({ length: COMPARE_MAX }, (_, i) => (
        <div key={i} className="flex items-center gap-2 border-b border-line-strong focus-within:border-gold">
          <label className="min-w-0 flex-1">
            <span className="sr-only">Watch {i + 1}</span>
            <select
              value={slugs[i] ?? ""}
              onChange={(e) => {
                const next = [...slugs];
                next[i] = e.target.value;
                go(next);
              }}
              className="h-12 w-full cursor-pointer appearance-none truncate bg-transparent text-sm text-ivory outline-none"
            >
              <option value="" className="bg-obsidian">
                {`Choose watch ${i + 1}…`}
              </option>
              {index.map((p) => (
                <option key={p.slug} value={p.slug} disabled={slugs.includes(p.slug) && slugs[i] !== p.slug} className="bg-obsidian">
                  {p.brand.name} {p.name}
                </option>
              ))}
            </select>
          </label>
          {slugs[i] && (
            <button type="button" onClick={() => go(slugs.filter((_, k) => k !== i))} className="grid size-10 place-items-center text-muted hover:text-ivory" aria-label={`Remove watch ${i + 1}`}>
              <X className="size-4" />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
