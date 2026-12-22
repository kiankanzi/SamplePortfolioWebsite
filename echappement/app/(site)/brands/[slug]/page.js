import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getBrand, getBrands } from "@/services/catalog";
import { PageIntro } from "@/components/layout/page-intro";
import { CatalogSection } from "@/components/catalog/catalog-section";

export async function generateStaticParams() {
  return (await getBrands()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }) {
  const brand = await getBrand((await params).slug);
  if (!brand) return { title: "Maison not found" };
  return { title: brand.name, description: brand.tagline };
}

async function BrandHeader({ params }) {
  const brand = await getBrand((await params).slug);
  if (!brand) notFound();
  const paragraphs = (brand.story || "").split(/\n\s*\n/).filter(Boolean);
  return (
    <>
      <PageIntro
        plate={`brand-${brand.slug}`}
        eyebrow={`${brand.city ? `${brand.city}, ` : ""}${brand.country} · Since ${brand.founded}`}
        title={brand.name}
        lede={brand.description}
        crumbs={[{ label: "Home", href: "/" }, { label: "Maisons", href: "/brands" }, { label: brand.name }]}
      />
      {paragraphs.length > 0 && (
        <section className="shell grid gap-10 border-t border-line py-16 lg:grid-cols-12 lg:py-24" aria-label={`About ${brand.name}`}>
          <div className="lg:col-span-4">
            <p className="eyebrow text-muted">History</p>
            <p className="display display-sm mt-5 max-w-sm text-ivory-dim">&ldquo;{brand.tagline}&rdquo;</p>
          </div>
          <div className="prose-lux space-y-5 lg:col-span-7 lg:col-start-6">
            {paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

async function BrandCatalog({ params, searchParams }) {
  const { slug } = await params;
  return (
    <section className="shell pb-28 pt-8" aria-label="Watches">
      <h2 className="eyebrow mb-6 text-muted">The references</h2>
      <CatalogSection searchParams={searchParams} basePath={`/brands/${slug}`} fixed={{ brand: slug }} />
    </section>
  );
}

export default function BrandPage({ params, searchParams }) {
  return (
    <>
      <Suspense fallback={<div className="shell min-h-[110svh] pt-[calc(var(--header-h)+5rem)]" />}>
        <BrandHeader params={params} />
      </Suspense>
      <Suspense fallback={<div className="min-h-screen" />}>
        <BrandCatalog params={params} searchParams={searchParams} />
      </Suspense>
    </>
  );
}
