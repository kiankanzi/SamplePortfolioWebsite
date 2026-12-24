import { Suspense } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { notFound } from "next/navigation";
import { getAllProductSlugs, getProduct, getRelatedProducts } from "@/services/catalog";
import {
  AVAILABILITY_LABELS,
  MOVEMENT_LABELS,
  dialCaption,
  formatFrequency,
  formatMm,
  formatPowerReserve,
  formatPrice,
  formatWaterResistance,
} from "@/lib/format";
import { ProductGallery } from "@/components/product/product-gallery";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductCard } from "@/components/product/product-card";
import { WarmLink } from "@/components/ui/warm-link";

export async function generateStaticParams() {
  return (await getAllProductSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Watch not found" };
  return {
    title: `${product.brand.name} ${product.name}`,
    description: product.tagline,
    openGraph: { images: product.mainImage ? [{ url: product.mainImage }] : [] },
  };
}

function Spec({ label, children }) {
  return (
    <div className="grid grid-cols-[9rem_1fr] gap-4 border-b border-line py-3.5 text-sm sm:grid-cols-[12rem_1fr]">
      <dt className="text-stone">{label}</dt>
      <dd className="num text-ink-soft">{children}</dd>
    </div>
  );
}

async function Product({ params }) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const images = product.images.length ? product.images : product.mainImage ? [{ url: product.mainImage, alt: `${product.brand.name} ${product.name}` }] : [];
  const stockNote =
    product.availability === "LOW_STOCK"
      ? `Last ${product.stock === 1 ? "piece" : `${product.stock} pieces`} available`
      : product.availability === "IN_STOCK"
        ? "Available to reserve online"
        : product.availability === "ON_REQUEST"
          ? "Allocated by request through a client advisor"
          : "Currently sold out";

  return (
    <>
      <div className="shell grid gap-10 pb-20 pt-[calc(var(--header-h)+1.5rem)] lg:grid-cols-12 lg:gap-16 lg:pt-[calc(var(--header-h)+2.5rem)]">
        <div className="lg:col-span-7">
          <ProductGallery
            slug={product.slug}
            images={images}
            name={product.name}
            appearance={product.appearance}
            sizeMm={product.caseDiameterMm}
            caption={dialCaption(product)}
            model3d={product.model3d}
          />
        </div>
        <div className="lg:col-span-5">
          <nav aria-label="Breadcrumb" className="text-xs text-stone">
            <Link href="/watches" className="link hover:text-ink">
              Watches
            </Link>
            <span aria-hidden> / </span>
            <WarmLink href={`/brands/${product.brand.slug}`} className="link hover:text-ink">
              {product.brand.name}
            </WarmLink>
          </nav>
          <p className="eyebrow mt-10 text-stone">{product.brand.name}</p>
          <h1 className="display display-md mt-4 text-balance">{product.name}</h1>
          <p className="num mt-3 text-sm text-stone">
            Ref. {product.reference} · {formatMm(product.caseDiameterMm)} · {product.caseMaterial}
          </p>
          <p className="mt-6 text-lg text-ink-soft">{product.tagline}</p>

          <div className="mt-10 flex items-end justify-between border-t border-line pt-6">
            <div>
              <p className="num font-display text-3xl font-light">{formatPrice(product.priceCents, product.currency)}</p>
              <p className="mt-1 text-xs text-stone">Demonstration price · no payment is taken online</p>
            </div>
            <p className={`eyebrow text-right ${product.availability === "SOLD_OUT" ? "text-stone" : "text-brass"}`}>{AVAILABILITY_LABELS[product.availability]}</p>
          </div>
          <p className="mt-2 text-xs text-stone">{stockNote}</p>
          <div className="mt-8">
            <PurchasePanel
              product={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                reference: product.reference,
                stock: product.stock,
                availability: product.availability,
                brand: { name: product.brand.name },
              }}
            />
          </div>

          <ul className="mt-8 grid gap-2.5 border-y border-line py-5 text-sm text-ink-soft">
            {["Reserved for you at checkout", "Payment arranged personally by a client advisor", "Insured delivery to your door"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <Check className="size-4 shrink-0 text-brass" strokeWidth={1.6} aria-hidden />
                {t}
              </li>
            ))}
          </ul>

          <div className="prose-lux mt-12 space-y-4 text-[0.95rem]">
            <p>{product.description}</p>
          </div>

          <section className="mt-14" aria-labelledby="specs">
            <h2 id="specs" className="font-display text-2xl font-medium">
              Specifications
            </h2>
            <dl className="mt-5 border-t border-line">
              <Spec label="Movement">
                {MOVEMENT_LABELS[product.movementType]}, calibre {product.calibre}
              </Spec>
              {product.powerReserveHours != null && <Spec label="Power reserve">{formatPowerReserve(product.powerReserveHours)}</Spec>}
              {product.frequencyVph ? <Spec label="Frequency">{formatFrequency(product.frequencyVph)}</Spec> : null}
              {product.jewels ? <Spec label="Jewels">{product.jewels}</Spec> : null}
              <Spec label="Case">
                {product.caseMaterial}, {formatMm(product.caseDiameterMm)} × {formatMm(product.caseThicknessMm)}
              </Spec>
              <Spec label="Dial">{product.dialColor}</Spec>
              <Spec label="Crystal">{product.crystal}</Spec>
              <Spec label="Water resistance">{formatWaterResistance(product.waterResistanceM)}</Spec>
              <Spec label="Strap">{product.strapMaterial}</Spec>
              <Spec label="Functions">{product.functions.join(", ")}</Spec>
              <Spec label="Introduced">{product.releaseYear}</Spec>
              <Spec label="SKU">{product.sku}</Spec>
            </dl>
          </section>

          {product.categories.length > 0 && (
            <p className="mt-8 flex flex-wrap gap-x-4 gap-y-2 text-xs text-stone">
              In
              {product.categories.map((c) => (
                <WarmLink key={c.slug} href={`/collections/${c.slug}`} className="link-static link text-ink-soft hover:text-ink">
                  {c.name}
                </WarmLink>
              ))}
            </p>
          )}
        </div>
      </div>
      <Suspense fallback={null}>
        <Related product={product} />
      </Suspense>
    </>
  );
}

async function Related({ product }) {
  const related = await getRelatedProducts({ id: product.id, brandId: product.brandId, categories: product.categories });
  if (!related.length) return null;
  return (
    <section className="border-t border-line bg-linen/60 py-20 lg:py-28" aria-labelledby="related">
      <div className="shell">
        <div className="flex items-end justify-between gap-6">
          <h2 id="related" className="display display-sm">
            You may also consider
          </h2>
          <Link href="/watches" className="link eyebrow text-ink-soft hover:text-ink">
            All watches
          </Link>
        </div>
        <ul className="mt-12 grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-4">
          {related.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} sizes="(min-width: 1024px) 23vw, (min-width: 400px) 45vw, 90vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function ProductPage({ params }) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <Product params={params} />
    </Suspense>
  );
}

// Holds the shape of the page (gallery left, details right) while the watch loads.
function ProductSkeleton() {
  return (
    <div className="shell grid gap-10 pb-20 pt-[calc(var(--header-h)+2rem)] lg:grid-cols-12 lg:gap-16" aria-hidden>
      <div className="tile aspect-[4/5] sm:aspect-square lg:col-span-7 lg:aspect-[5/6]" />
      <div className="lg:col-span-5">
        <div className="skeleton h-3 w-40" />
        <div className="skeleton mt-10 h-4 w-24" />
        <div className="skeleton mt-4 h-12 w-3/4" />
        <div className="skeleton mt-4 h-4 w-1/2" />
        <div className="skeleton mt-10 h-9 w-40" />
        <div className="skeleton mt-8 h-13 w-full" />
      </div>
    </div>
  );
}
