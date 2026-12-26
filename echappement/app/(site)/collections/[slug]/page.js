import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getCategories, getCategory } from "@/services/catalog";
import { PageIntro } from "@/components/layout/page-intro";
import { CatalogSection } from "@/components/catalog/catalog-section";

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }) {
  const category = await getCategory((await params).slug);
  if (!category) return { title: "Collection not found" };
  return { title: category.name, description: category.description };
}

async function Collection({ params, searchParams }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  return (
    <>
      <PageIntro
        plate={`collection-${slug}`}
        short
        eyebrow="Collection"
        title={category.name}
        lede={category.description}
        crumbs={[{ label: "Home", href: "/" }, { label: "Watches", href: "/watches" }, { label: category.name }]}
      />
      <section className="shell pb-28" aria-label="Watches">
        <CatalogSection searchParams={searchParams} basePath={`/collections/${slug}`} fixed={{ category: slug }} />
      </section>
    </>
  );
}

export default function CollectionPage({ params, searchParams }) {
  return (
    <Suspense fallback={<div className="shell min-h-[110svh] pt-[calc(var(--header-h)+5rem)]" />}>
      <Collection params={params} searchParams={searchParams} />
    </Suspense>
  );
}
