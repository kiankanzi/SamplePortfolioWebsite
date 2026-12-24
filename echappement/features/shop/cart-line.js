"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useShopActions } from "./shop-provider";
import { formatPrice } from "@/lib/format";

// One line of the bag, with its quantity (1 to the per-client limit) and removal.
export function CartLine({ line, max }) {
  const { setQuantity } = useShopActions();
  const [pending, startTransition] = useTransition();
  const [qty, setQty] = useState(line.quantity);
  const p = line.product;
  const limit = Math.max(1, Math.min(max, p.stock));

  const change = (value) => {
    setQty(value);
    startTransition(() => setQuantity(p.id, value));
  };

  return (
    <li className={`grid grid-cols-[6.5rem_1fr] gap-5 border-t border-line py-8 transition-opacity duration-300 first:border-t-0 sm:grid-cols-[9rem_1fr_auto] sm:gap-8 ${pending ? "opacity-60" : ""}`}>
      <Link href={`/watches/${p.slug}`} className="group tile relative aspect-[4/5]">
        {p.mainImage && <Image src={p.mainImage} alt={`${p.brand.name} ${p.name}`} fill sizes="144px" className="zoom object-contain" />}
      </Link>
      <div className="min-w-0">
        <p className="text-sm text-stone">{p.brand.name}</p>
        <Link href={`/watches/${p.slug}`} className="mt-1 block font-display text-xl font-medium leading-tight transition-colors hover:text-brass sm:text-2xl">
          {p.name}
        </Link>
        <p className="mt-2 text-sm text-stone">
          Ref. {p.reference} · {p.caseDiameterMm} mm · {p.caseMaterial}
        </p>
        {line.available ? (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
            <label className="flex items-center gap-3 text-sm text-stone">
              Quantity
              <select
                value={qty}
                disabled={pending}
                onChange={(e) => change(Number(e.target.value))}
                className="input-box w-20"
              >
                {Array.from({ length: limit }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" disabled={pending} onClick={() => change(0)} className="chip -ml-3.5">
              Remove
            </button>
          </div>
        ) : (
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
            <p className="text-xs text-danger">No longer available online. Ask an advisor about sourcing it.</p>
            <button type="button" disabled={pending} onClick={() => change(0)} className="chip -ml-3.5">
              Remove
            </button>
          </div>
        )}
        <p className="num mt-5 sm:hidden">{line.available ? formatPrice(line.lineCents, p.currency) : "—"}</p>
      </div>
      <p className="num hidden text-right sm:block">{line.available ? formatPrice(line.lineCents, p.currency) : "—"}</p>
    </li>
  );
}
