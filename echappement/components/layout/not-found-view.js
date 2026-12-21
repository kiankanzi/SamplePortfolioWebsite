import Link from "next/link";
import { EscapeWheel } from "@/components/brand/escape-wheel";

// The 404 page: a stopped escape wheel, and the ways back in.
export function NotFoundView() {
  return (
    <section className="shell grid min-h-[100svh] content-center pb-24 pt-[calc(var(--header-h)+3rem)]">
      <div className="grid items-center gap-16 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="eyebrow text-gold">Error 404</p>
          <h1 className="display display-xl mt-6 text-balance">This page has stopped.</h1>
          <p className="lede mt-8 max-w-lg">The address may have changed, or the reference has left the catalogue. Everything else is still running.</p>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/watches" className="btn btn-primary">
              Explore the watches
            </Link>
            <Link href="/search" className="btn btn-outline">
              Search
            </Link>
            <Link href="/" className="btn btn-outline">
              Home
            </Link>
          </div>
        </div>
        <div className="hidden justify-center text-graphite lg:col-span-5 lg:flex" aria-hidden>
          <EscapeWheel className="size-80" />
        </div>
      </div>
    </section>
  );
}
