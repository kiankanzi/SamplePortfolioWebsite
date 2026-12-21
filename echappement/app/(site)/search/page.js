import { Suspense } from "react";
import { Search } from "lucide-react";
import { CatalogSection } from "@/components/catalog/catalog-section";

export const metadata = { title: "Search", robots: { index: false } };

async function Heading({ searchParams }) {
  const q = String((await searchParams).q ?? "").slice(0, 100);
  return (
    <>
      <h1 className="display display-lg mt-5 text-balance">{q ? <>&ldquo;{q}&rdquo;</> : "Search the boutique"}</h1>
      <form action="/search" role="search" className="mt-10 flex max-w-2xl items-center gap-4 border-b border-line-strong focus-within:border-gold">
        <Search className="size-5 shrink-0 text-muted" strokeWidth={1.3} aria-hidden />
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Reference, maison, calibre…"
          aria-label="Search watches"
          className="h-16 w-full bg-transparent text-lg outline-none placeholder:text-graphite"
        />
        <button type="submit" className="eyebrow shrink-0 text-ivory-dim hover:text-ivory">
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
        <p className="eyebrow text-gold">Search</p>
        <Suspense fallback={<h1 className="display display-lg mt-5">Search the boutique</h1>}>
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
