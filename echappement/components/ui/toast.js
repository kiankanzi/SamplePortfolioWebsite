"use client";

import { X } from "lucide-react";
import { useShopActions } from "@/features/shop/shop-provider";

// The single notification slot: bag and wishlist confirmations, errors.
export function Toast() {
  const { toast, dismissToast } = useShopActions();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-[70] flex justify-center p-4 sm:justify-end sm:p-6">
      {toast ? (
        <div
          key={toast.id}
          role={toast.tone === "error" ? "alert" : "status"}
          className="pointer-events-auto flex max-w-md animate-fade-up items-start gap-4 border border-line-strong bg-field px-5 py-4 shadow-float"
        >
          <span
            aria-hidden
            className={`mt-2 size-1.5 shrink-0 rounded-full ${toast.tone === "error" ? "bg-danger" : toast.tone === "success" ? "bg-brass" : "bg-ink-soft"}`}
          />
          <p className="text-sm leading-relaxed text-ink">{toast.message}</p>
          <button type="button" onClick={dismissToast} className="-m-1 p-1 text-stone transition-colors hover:text-ink" aria-label="Dismiss">
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
