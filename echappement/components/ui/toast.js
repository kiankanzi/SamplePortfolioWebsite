"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { useShopActions } from "@/features/shop/shop-provider";

// The single notification slot: bag and wishlist confirmations, errors. The last message stays
// in place while it fades, so it leaves as calmly as it came.
export function Toast() {
  const { toast, dismissToast } = useShopActions();
  const [shown, setShown] = useState(null);
  if (toast && toast !== shown) setShown(toast);
  const open = Boolean(toast);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[var(--tray-h,0px)] z-[70] flex justify-center p-4 transition-[bottom] duration-300 ease-lux sm:justify-end sm:p-6"
    >
      {shown ? (
        <div
          className={`transition-[opacity,translate,visibility] ease-lux ${open ? "pointer-events-auto visible translate-y-0 opacity-100 duration-300" : "invisible translate-y-2 opacity-0 duration-200"}`}
        >
          <div
            key={shown.id}
            role={shown.tone === "error" ? "alert" : "status"}
            className="flex max-w-md animate-fade-up items-center gap-4 rounded-panel border border-line bg-field py-2.5 pl-5 pr-2.5 shadow-float"
          >
            <span
              aria-hidden
              className={`size-1.5 shrink-0 rounded-full ${shown.tone === "error" ? "bg-danger" : shown.tone === "success" ? "bg-brass" : "bg-ink-soft"}`}
            />
            <p className="text-sm leading-relaxed text-ink">{shown.message}</p>
            <button type="button" onClick={dismissToast} className="icon-btn" aria-label="Dismiss">
              <X className="size-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
