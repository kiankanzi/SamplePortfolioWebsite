import Image from "next/image";
import { getBrands } from "@/services/catalog";
import { PageIntro } from "@/components/layout/page-intro";
import { WarmLink } from "@/components/ui/warm-link";

export const metadata = {
  title: "The maisons",
  description: "The twelve watchmakers carried by Échappement, from Geneva's oldest houses to Japan's finest manufacture.",
};

export default async function BrandsPage() {
  const brands = await getBrands();
  return (
    <>
      <PageIntro
        plate="maisons"
        eyebrow="Directory"
        title="Twelve maisons"
        lede="Each was chosen for what it does better than anyone else: a case, a calibre, a way of finishing a bridge. Brand names are used to identify the watches only; Échappement is an independent demonstration store."
        crumbs={[{ label: "Home", href: "/" }, { label: "Maisons" }]}
      />
      <section className="shell pb-28">
        <ol className="sd-cards grid border-t border-line md:grid-cols-2">
          {brands.map((b, i) => (
            <li key={b.id} className="group relative border-b border-line md:odd:border-r md:[&:nth-child(odd)]:pr-8 md:[&:nth-child(even)]:pl-8">
              <div className="grid grid-cols-[1fr_auto] items-center gap-6 py-8 sm:py-10">
                <div className="min-w-0">
                  <p className="num eyebrow text-muted">
                    {String(i + 1).padStart(2, "0")} · {b.city ? `${b.city}, ` : ""}
                    {b.country} · {b.founded}
                  </p>
                  <h2 className="display display-md mt-4">
                    <WarmLink href={`/brands/${b.slug}`} className="after:absolute after:inset-0 after:content-[''] group-hover:text-gold-soft">
                      {b.name}
                    </WarmLink>
                  </h2>
                  <p className="mt-4 max-w-sm text-sm text-ivory-dim">{b.tagline}</p>
                  <p className="eyebrow mt-6 text-muted">
                    {b.productCount} {b.productCount === 1 ? "reference" : "references"}
                  </p>
                </div>
                {b.signature?.mainImage && (
                  <div className="relative aspect-[4/5] w-28 sm:w-40">
                    <Image
                      src={b.signature.mainImage}
                      alt={`${b.name} ${b.signature.name}`}
                      fill
                      sizes="160px"
                      className="object-contain transition-transform duration-700 ease-[var(--ease-lux)] group-hover:scale-105"
                    />
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
