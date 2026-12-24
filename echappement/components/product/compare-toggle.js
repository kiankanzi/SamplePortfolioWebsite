"use client";

import { Check, Plus } from "lucide-react";
import { useCompareList, toggleCompare, COMPARE_MAX } from "@/features/compare/compare-store";
import { useShopActions } from "@/features/shop/shop-provider";

export function CompareToggle({ slug, name, className = "" }) {
  const list = useCompareList();
  const { notify } = useShopActions();
  const on = list.includes(slug);
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        const r = toggleCompare(slug);
        if (r === "full") notify(`You can compare up to ${COMPARE_MAX} watches. Remove one first.`);
      }}
      className={`group/compare inline-flex min-h-11 touch-manipulation items-center gap-1.5 transition-colors ${on ? "text-brass" : "text-stone hover:text-ink"} ${className}`}
    >
      {/* The two marks trade places; the label stays put, so nothing beside it moves. */}
      <span aria-hidden className={`relative grid size-5 place-items-center rounded-full border transition-colors ${on ? "border-brass bg-brass text-paper" : "border-line-strong group-hover/compare:border-ink-soft"}`}>
        <Plus className={`absolute size-3 transition-[opacity,scale] ease-lux ${on ? "scale-50 opacity-0" : "scale-100 opacity-100"}`} strokeWidth={1.6} />
        <Check className={`absolute size-3 transition-[opacity,scale] ease-lux ${on ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} strokeWidth={2} />
      </span>
      <span className="text-sm">Compare</span>
      <span className="sr-only">{name}</span>
    </button>
  );
}
