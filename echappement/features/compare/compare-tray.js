"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearCompare, useCompareList, COMPARE_MAX } from "./compare-store";

// A small tray at the foot of the screen while watches are queued for comparison.
export function CompareTray() {
  const list = useCompareList();
  const pathname = usePathname();
  const open = list.length > 0 && !pathname.startsWith("/compare") && !pathname.startsWith("/checkout");

  // Notices sit above the tray, and the end of the page can scroll clear of it.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.setProperty("--tray-h", "5rem");
    return () => root.style.removeProperty("--tray-h");
  }, [open]);

  return (
    <div
      inert={!open}
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-[opacity,translate,visibility] ease-lux ${
        open ? "visible translate-y-0 opacity-100 duration-300" : "invisible translate-y-4 opacity-0 duration-200"
      }`}
    >
      <div className="pointer-events-auto flex min-h-16 w-full max-w-xl items-center justify-between gap-4 rounded-panel border border-line bg-paper py-2 pl-5 pr-2.5 shadow-float">
        <div className="flex items-center gap-4">
          <span aria-hidden className="flex gap-1.5">
            {Array.from({ length: COMPARE_MAX }, (_, i) => (
              <span key={i} className={`size-2 rounded-full transition-colors duration-300 ${i < list.length ? "bg-brass" : "bg-linen-2"}`} />
            ))}
          </span>
          <p className="text-sm text-ink-soft">
            <span className="num text-ink">{list.length}</span> of {COMPARE_MAX} <span className="max-xs:sr-only">watches selected</span>
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={clearCompare} className="chip">
            Clear
          </button>
          {/* Not while the tray is empty: a hidden link would still preload its page. */}
          {list.length > 0 && (
            <Link href={`/compare?w=${list.join(",")}`} className="btn btn-primary btn-sm">
              Compare
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
