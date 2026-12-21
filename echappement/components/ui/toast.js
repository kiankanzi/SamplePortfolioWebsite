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
          className="pointer-events-auto flex max-w-md animate-fade-up items-start gap-4 border border-line-strong bg-surface px-5 py-4 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.8)]"
        >
          <span
            aria-hidden
            className={`mt-2 size-1.5 shrink-0 rounded-full ${toast.tone === "error" ? "bg-danger" : toast.tone === "success" ? "bg-gold" : "bg-ivory-dim"}`}
          />
          <p className="text-sm leading-relaxed text-ivory">{toast.message}</p>
          <button type="button" onClick={dismissToast} className="-m-1 p-1 text-muted transition-colors hover:text-ivory" aria-label="Dismiss">
            <X className="size-4" strokeWidth={1.5} />
          </button>
        </div>
      ) : null}
    </div>
  );
}
