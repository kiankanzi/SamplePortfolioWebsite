"use client";

import { Suspense, useState } from "react";
import { Heart } from "lucide-react";
import { useShopActions, useShopState } from "@/features/shop/shop-provider";

function Inner({ product, className, withLabel }) {
  const { wishlist } = useShopState();
  const { toggleWishlist } = useShopActions();
  const [busy, setBusy] = useState(false);
  const saved = wishlist.includes(product.id);
  return (
    <Button
      saved={saved}
      busy={busy}
      className={className}
      withLabel={withLabel}
      name={product.name}
      onClick={async () => {
        setBusy(true);
        await toggleWishlist(product);
        setBusy(false);
      }}
    />
  );
}

function Button({ saved, busy, onClick, className = "", withLabel, name }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy || !onClick}
      aria-pressed={saved}
      aria-label={withLabel ? undefined : saved ? `Remove ${name} from your wishlist` : `Save ${name} to your wishlist`}
      className={`group/save touch-manipulation ${withLabel ? "inline-flex min-h-11 items-center gap-2 transition-colors" : "icon-btn"} ${saved ? "text-brass" : "text-ink-soft hover:text-ink"} ${className}`}
    >
      <Heart
        className={`size-[1.1rem] transition-[fill-opacity,scale] duration-300 ease-lux group-active/save:scale-90 ${saved ? "[fill-opacity:1]" : "[fill-opacity:0]"} ${busy ? "scale-90" : ""}`}
        strokeWidth={1.4}
        fill="currentColor"
        aria-hidden
      />
      {withLabel && <span className="eyebrow">{saved ? "Saved" : "Save"}</span>}
    </button>
  );
}

export function WishlistButton(props) {
  return (
    <Suspense fallback={<Button saved={false} className={props.className} withLabel={props.withLabel} name={props.product.name} />}>
      <Inner {...props} />
    </Suspense>
  );
}
