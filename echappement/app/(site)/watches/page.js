import { PageIntro } from "@/components/layout/page-intro";
import { CatalogSection } from "@/components/catalog/catalog-section";

export const metadata = {
  title: "All watches",
  description: "Ninety-six references from twelve maisons, from everyday steel sports watches to grand complications.",
};

export default function WatchesPage({ searchParams }) {
  return (
    <>
      <PageIntro
        plate="watches"
        short
        eyebrow="The collection"
        title="Every watch in the boutique"
        lede="Twelve maisons, eight references from each. Filter by maison, collection, movement or price. Prices and stock are demonstration values."
        crumbs={[{ label: "Home", href: "/" }, { label: "Watches" }]}
      />
      <section className="shell pb-28" aria-label="Watches">
        <CatalogSection searchParams={searchParams} basePath="/watches" />
      </section>
    </>
  );
}
