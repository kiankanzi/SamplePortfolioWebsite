"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clearCompare, useCompareList } from "./compare-store";

// A slim bar at the bottom of the screen while watches are queued for comparison.
export function CompareTray() {
  const list = useCompareList();
  const pathname = usePathname();
  if (!list.length || pathname.startsWith("/compare") || pathname.startsWith("/checkout")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-obsidian/95 backdrop-blur-sm">
      <div className="shell flex min-h-16 items-center justify-between gap-4 py-2">
        <p className="text-sm text-ivory-dim">
          <span className="num text-ivory">{list.length}</span> of 3 watches selected
        </p>
        <div className="flex items-center gap-4">
          <button type="button" onClick={clearCompare} className="link text-xs text-muted hover:text-ivory">
            Clear
          </button>
          <Link href={`/compare?w=${list.join(",")}`} className="btn btn-primary btn-sm">
            Compare
          </Link>
        </div>
      </div>
    </div>
  );
}
