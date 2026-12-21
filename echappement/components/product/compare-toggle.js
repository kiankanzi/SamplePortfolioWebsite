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
      className={`inline-flex min-h-8 items-center gap-2 transition-colors ${on ? "text-gold" : "text-muted hover:text-ivory"} ${className}`}
    >
      {on ? <Check className="size-3.5" aria-hidden /> : <Plus className="size-3.5" aria-hidden />}
      <span className="eyebrow text-[0.62rem]">{on ? "Comparing" : "Compare"}</span>
      <span className="sr-only">{name}</span>
    </button>
  );
}
