import { Suspense } from "react";
import { Search } from "lucide-react";
import { CatalogSection } from "@/components/catalog/catalog-section";

export const metadata = { title: "Search", robots: { index: false } };

async function Heading({ searchParams }) {
  const q = String((await searchParams).q ?? "").slice(0, 100);
  return (
    <>
      <h1 className="display display-lg text-balance">{q ? <>&ldquo;{q}&rdquo;</> : "Search the boutique"}</h1>
      <form action="/search" role="search" className="mt-10 flex max-w-2xl items-center gap-3 rounded-control border border-line-strong bg-field p-1.5 pl-4 transition-[border-color,box-shadow] focus-within:border-brass focus-within:shadow-[0_0_0_3px_rgb(200_166_106/0.28)]">
        <Search className="size-5 shrink-0 text-stone" strokeWidth={1.3} aria-hidden />
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Reference, maison, calibre…"
          aria-label="Search watches"
          className="h-11 w-full min-w-0 bg-transparent text-base sm:text-lg outline-none placeholder:text-hush"
        />
        <button type="submit" className="btn btn-primary btn-sm shrink-0">
          Search
        </button>
      </form>
    </>
  );
}

export default function SearchPage({ searchParams }) {
  return (
    <>
      <header className="shell pb-12 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <Suspense fallback={<h1 className="display display-lg">Search the boutique</h1>}>
          <Heading searchParams={searchParams} />
        </Suspense>
      </header>
      <section className="shell pb-28" aria-label="Results">
        <CatalogSection
          searchParams={searchParams}
          basePath="/search"
          empty="Nothing matched that search. Try a maison (Omega), a model (Royal Oak), a calibre (3235) or a material (titanium)."
        />
      </section>
    </>
  );
}
