import Image from "next/image";
import { formatPrice, AVAILABILITY_LABELS, formatMm } from "@/lib/format";
import { WishlistButton } from "./wishlist-button";
import { CompareToggle } from "./compare-toggle";
import { SharedWatch } from "@/components/motion/shared-watch";
import { WarmLink } from "@/components/ui/warm-link";

/*
  The catalogue card: a still render on graphite, the maison as a small label, the model in
  the display serif, then reference, size and price. On devices that can hover, the second
  image (the dial, straight on) fades in. Opening the watch carries the picture across to its
  page; pass shared={false} where the same watch may appear twice.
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
          className="object-contain transition-[opacity,transform] duration-700 ease-[var(--ease-lux)] group-hover:scale-[1.03] [@media(hover:hover)]:group-hover:opacity-0"
        />
      )}
      {second && second.url !== main && (
        <Image
          src={second.url}
          alt=""
          aria-hidden
          fill
          sizes={sizes}
          className="object-contain opacity-0 transition-opacity duration-700 ease-[var(--ease-lux)] [@media(hover:hover)]:group-hover:opacity-100"
        />
      )}
    </div>
  );
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        {shared ? <SharedWatch slug={product.slug}>{picture}</SharedWatch> : picture}
        {flag && <span className="eyebrow absolute left-3 top-3 bg-obsidian/85 px-2 py-1 text-[0.6rem] text-gold-soft">{flag}</span>}
        <WishlistButton product={product} className="absolute right-1 top-1 z-10 grid size-11 place-items-center" />
      </div>
      <div className="mt-4 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-muted">{product.brand.name}</p>
          <h3 className="mt-2 font-display text-xl leading-tight text-ivory [font-variation-settings:'opsz'_36]">
            <WarmLink href={`/watches/${product.slug}`} className="after:absolute after:inset-0 after:content-['']">
              {product.name}
            </WarmLink>
          </h3>
          <p className="num mt-1.5 text-xs text-muted">
            Ref. {product.reference} · {formatMm(product.caseDiameterMm)}
          </p>
        </div>
        <p className="num shrink-0 pt-6 text-sm text-ivory-dim">{formatPrice(product.priceCents, product.currency)}</p>
      </div>
      <CompareToggle slug={product.slug} name={product.name} className="relative z-10 mt-2 self-start" />
    </article>
  );
}
