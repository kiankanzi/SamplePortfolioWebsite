"use client";

import Link from "next/link";

// A page failed to render (a database hiccup, a bad request). Say so plainly and offer a way on.
export default function SiteError({ error, reset }) {
  return (
    <section className="shell grid min-h-[80svh] content-center pb-24 pt-[calc(var(--header-h)+3rem)]">
      <div className="max-w-2xl">
        <h1 className="display display-lg text-balance">This page didn&rsquo;t load.</h1>
        <p className="lede mt-6 max-w-lg">
          Something went wrong on our side, and nothing you did caused it. Try again in a moment; your bag and wishlist are safe.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <button type="button" onClick={() => reset()} className="btn btn-primary">
            Try again
          </button>
          <Link href="/watches" className="btn btn-outline">
            Explore the watches
          </Link>
          <Link href="/contact" className="btn btn-outline">
            Contact an advisor
          </Link>
        </div>
        {error?.digest && <p className="num mt-8 text-sm text-stone">Reference: {error.digest}</p>}
      </div>
    </section>
  );
}
