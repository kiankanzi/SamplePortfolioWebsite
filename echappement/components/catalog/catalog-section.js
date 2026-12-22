import { Suspense } from "react";
import { getBrands, getCategories, findProducts } from "@/services/catalog";
import { parseCatalogQuery } from "@/lib/catalog-query";
import { CatalogFilters } from "./catalog-filters";
import { ProductGrid, ProductGridSkeleton } from "./product-grid";
import { Pagination } from "./pagination";

/*
  A filtered, sorted, paginated product listing. Reads search params, so it renders inside
  <Suspense> and the rest of the page stays in the static shell.
*/
export function CatalogSection(props) {
  return (
    <Suspense fallback={<ProductGridSkeleton />}>
      <Results {...props} />
    </Suspense>
  );
}

async function Results({ searchParams, basePath, fixed = {}, empty }) {
  const sp = await searchParams;
  const query = parseCatalogQuery(sp, fixed);
  const [result, brands, categories] = await Promise.all([findProducts(query), getBrands(), getCategories()]);
  return (
    <CatalogFilters brands={brands} categories={categories} total={result.total} fixed={fixed}>
      <ProductGrid products={result.items} empty={empty} resetHref={basePath === "/search" ? undefined : basePath} />
      <Pagination page={result.page} pages={result.pages} basePath={basePath} params={sp} />
    </CatalogFilters>
  );
}
