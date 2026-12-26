import Image from "next/image";
import { SharedWatch } from "@/components/motion/shared-watch";
import { formatPrice, AVAILABILITY_LABELS, formatMm } from "@/lib/format";
import { WishlistButton } from "./wishlist-button";
import { CompareToggle } from "./compare-toggle";
import { WarmLink } from "@/components/ui/warm-link";

/*
  The catalogue card. The render does the talking: a tall lit tile that lifts a little under the
  pointer while the second view (the dial, straight on) fades in. Below it the maison, the model
  and its reference, then price and comparison on one line that sits at the foot of the card, so
  a row of cards lines up whatever the length of the names.
  Opening the watch carries the picture across to its page; pass shared={false} where the same
  watch may appear twice.
*/
export function ProductCard({ product, priority = false, shared = true, sizes = "(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 90vw" }) {
  const [first, second] = product.images ?? [];
  const main = product.mainImage || first?.url;
  const alt = first?.alt || `${product.brand.name} ${product.name}`;
  const flag = product.availability !== "IN_STOCK" ? AVAILABILITY_LABELS[product.availability] : null;
  // Both views in one box, so the picture that travels to the product page is the one on screen.
  const picture = (
    <div className="absolute inset-0">
      {main && (
        <Image
          src={main}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`zoom object-contain ${second && second.url !== main ? "group-hover:opacity-0" : ""}`}
        />
      )}
      {second && second.url !== main && (
        <Image
          src={second.url}
          alt=""
          aria-hidden
          fill
          sizes={sizes}
          // Touch screens cannot hover: there the second view is never downloaded.
          className="zoom hidden object-contain opacity-0 group-hover:opacity-100 [@media(hover:hover)]:block"
        />
      )}
    </div>
  );
  return (
    <article className="group relative flex h-full flex-col">
      <div className="tile relative aspect-[4/5] transition-[translate,box-shadow] duration-300 ease-lux group-hover:-translate-y-1 group-hover:shadow-float">
        {shared ? <SharedWatch slug={product.slug}>{picture}</SharedWatch> : picture}
        {flag && <span className="absolute left-2.5 top-2.5 rounded-control bg-paper/90 px-2.5 py-1 text-xs font-medium text-brass sm:left-3 sm:top-3">{flag}</span>}
      </div>
      {/* Beside the tile, not in it: the lifted tile is its own layer, and the card's link would cover the button. */}
      <span className="absolute right-1.5 top-1.5 z-10 transition-[translate] duration-300 ease-lux group-hover:-translate-y-1 sm:right-2.5 sm:top-2.5">
        {/* Only what the button needs: the whole record would be sent to the browser once per card. */}
        <WishlistButton product={{ id: product.id, name: product.name }} className="bg-paper/80" />
      </span>
      <div className="mt-4 flex flex-1 flex-col sm:mt-5">
        <p className="text-sm text-stone">{product.brand.name}</p>
        <h3 className="mt-0.5 font-display text-lg font-medium leading-tight text-ink text-pretty sm:text-xl">
          <WarmLink href={`/watches/${product.slug}`} className="rounded-tile after:absolute after:inset-0 after:rounded-tile after:content-['']">
            {product.name}
          </WarmLink>
        </h3>
        <p className="num mt-1.5 text-[0.8125rem] leading-snug text-stone sm:text-sm">
          <span className="max-sm:sr-only">Ref. {product.reference} · </span>
          {formatMm(product.caseDiameterMm)}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 pt-1.5">
          <p className="num text-[0.9375rem] font-medium text-ink">{formatPrice(product.priceCents, product.currency)}</p>
          <CompareToggle slug={product.slug} name={product.name} className="relative z-10" />
        </div>
      </div>
    </article>
  );
}
