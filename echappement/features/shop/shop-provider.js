"use client";

import { createContext, use, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

/*
  Client-side view of the visitor's shop state (user, bag count, saved watches).
  The server layout starts reading it without waiting and passes the promise down; consumers
  unwrap it with use() inside <Suspense>, so the static shell never waits on cookies.
  Mutations go to the route handlers in app/api and replace the state with their answer.
*/
const ShopContext = createContext(null);

const EMPTY = { user: null, cartCount: 0, wishlist: [] };

export function ShopProvider({ statePromise, children }) {
  const [override, setOverride] = useState(null);
  const [toast, setToast] = useState(null);
  const router = useRouter();

  const notify = useCallback((message, tone = "neutral") => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 4200);
  }, []);

  const request = useCallback(async (url, body, method = "POST") => {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    return data;
  }, []);

  const value = useMemo(
    () => ({
      statePromise,
      override,
      toast,
      notify,
      dismissToast: () => setToast(null),
      async addToCart(product, quantity = 1) {
        try {
          const data = await request("/api/cart", { productId: product.id, quantity });
          setOverride((s) => ({ ...(s ?? {}), cartCount: data.count }));
          notify(`${product.brandName ? product.brandName + " " : ""}${product.name} is in your bag.`, "success");
          router.refresh();
          return true;
        } catch (e) {
          notify(e.message, "error");
          return false;
        }
      },
      async setQuantity(productId, quantity) {
        try {
          const data = await request("/api/cart", { productId, quantity }, "PATCH");
          setOverride((s) => ({ ...(s ?? {}), cartCount: data.count }));
          router.refresh();
        } catch (e) {
          notify(e.message, "error");
        }
      },
      async toggleWishlist(product) {
        try {
          const data = await request("/api/wishlist", { productId: product.id });
          setOverride((s) => ({ ...(s ?? {}), wishlist: data.ids }));
          notify(data.saved ? `Saved ${product.name} to your wishlist.` : `Removed ${product.name} from your wishlist.`);
          router.refresh();
          return data.saved;
        } catch (e) {
          notify(e.message, "error");
          return null;
        }
      },
    }),
    [statePromise, override, toast, notify, request, router],
  );

  return <ShopContext value={value}>{children}</ShopContext>;
}

function useShopContext() {
  const ctx = use(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>.");
  return ctx;
}

// Suspends until the visitor's state has loaded: render inside <Suspense>.
export function useShopState() {
  const ctx = useShopContext();
  const base = ctx.statePromise ? use(ctx.statePromise) : EMPTY;
  return { ...base, ...(ctx.override ?? {}) };
}

// Actions only; never suspends.
export function useShopActions() {
  return useShopContext();
}
