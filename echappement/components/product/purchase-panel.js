"use client";

import { useState } from "react";
import Link from "next/link";
import { useShopActions } from "@/features/shop/shop-provider";
import { WishlistButton } from "./wishlist-button";
import { CompareToggle } from "./compare-toggle";

// Add to bag, or enquire when a reference isn't sold online.
export function PurchasePanel({ product }) {
  const { addToCart } = useShopActions();
  const [busy, setBusy] = useState(false);
  const purchasable = product.stock > 0 && (product.availability === "IN_STOCK" || product.availability === "LOW_STOCK");
  const enquiry = `/contact?subject=${encodeURIComponent(`Enquiry: ${product.brand.name} ${product.name} (${product.reference})`)}`;

  return (
    <div>
      {purchasable ? (
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await addToCart({ id: product.id, name: product.name, brandName: product.brand.name });
            setBusy(false);
          }}
        >
          {busy ? "Adding…" : "Add to bag"}
        </button>
      ) : (
        <Link href={enquiry} className="btn btn-primary btn-block">
          {product.availability === "SOLD_OUT" ? "Join the waiting list" : "Enquire with an advisor"}
        </Link>
      )}
      <div className="mt-3 grid grid-cols-2 gap-3">
        {purchasable && (
          <Link href={enquiry} className="btn btn-outline btn-sm">
            Ask an advisor
          </Link>
        )}
        <Link href={`/viewer?watch=${product.slug}`} className={`btn btn-outline btn-sm ${purchasable ? "" : "col-span-2"}`}>
          Explore the anatomy
        </Link>
      </div>
      <div className="mt-6 flex items-center gap-6">
        <WishlistButton product={product} withLabel />
        <CompareToggle slug={product.slug} name={product.name} />
      </div>
    </div>
  );
}
