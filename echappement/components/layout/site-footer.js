import Link from "next/link";
import { getSettings } from "@/services/settings";
import { EscapeWheel } from "@/components/brand/escape-wheel";
import { NewsletterForm } from "@/features/marketing/newsletter-form";

const COLUMNS = [
  {
    title: "Boutique",
    links: [
      { href: "/watches", label: "All watches" },
      { href: "/brands", label: "Maisons" },
      { href: "/design", label: "Design your own" },
      { href: "/compare", label: "Compare" },
      { href: "/search", label: "Search" },
    ],
  },
  {
    title: "Discover",
    links: [
      { href: "/complications", label: "Complications" },
      { href: "/anatomy", label: "Anatomy of a watch" },
      { href: "/viewer", label: "3D Atelier" },
      { href: "/journal", label: "Journal" },
      { href: "/about", label: "About" },
    ],
  },
  {
    title: "Client services",
    links: [
      { href: "/contact", label: "Contact a client advisor" },
      { href: "/care", label: "Care and servicing" },
      { href: "/shipping", label: "Delivery and returns" },
      { href: "/faq", label: "Questions" },
      { href: "/account", label: "Your account" },
    ],
  },
];

export async function SiteFooter() {
  const s = await getSettings();
  const socials = [
    { href: s.instagram, label: "Instagram" },
    { href: s.youtube, label: "YouTube" },
    { href: s.linkedin, label: "LinkedIn" },
  ].filter((x) => x.href);

  return (
    <footer className="dark-band relative mt-auto pb-[var(--tray-h,0px)]">
      <div className="shell grid gap-x-10 gap-y-16 pb-14 pt-20 lg:grid-cols-12 lg:pb-20 lg:pt-28">
        <div className="lg:col-span-5">
          <h2 className="display display-md max-w-[15ch] text-balance">Four letters a year, on watches and how they work.</h2>
          <NewsletterForm />
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-10 gap-y-12 sm:grid-cols-3 lg:col-span-6 lg:col-start-7 lg:pt-3">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="mb-4 text-sm text-stone">{col.title}</p>
              <ul className="text-[0.9375rem] text-ink-soft sm:space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link transition-colors hover:text-ink max-sm:inline-block max-sm:py-2">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="shell">
        <div className="grid gap-x-10 gap-y-6 border-t border-line py-9 text-sm leading-relaxed text-ink-soft sm:grid-cols-2 lg:grid-cols-12">
          <address className="whitespace-pre-line not-italic lg:col-span-3">{s.address}</address>
          <p className="lg:col-span-3">
            <a href={`mailto:${s.contactEmail}`} className="link transition-colors hover:text-ink">{s.contactEmail}</a>
            <br />
            <a href={`tel:${s.contactPhone.replace(/\s+/g, "")}`} className="link num transition-colors hover:text-ink">{s.contactPhone}</a>
          </p>
          <p className="lg:col-span-3 lg:col-start-7">{s.hours}</p>
          {socials.length > 0 && (
            <ul className="flex gap-6 lg:col-span-3 lg:justify-end">
              {socials.map((x) => (
                <li key={x.label}>
                  <a href={x.href} target="_blank" rel="noopener noreferrer" className="link transition-colors hover:text-ink">{x.label}</a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-4 border-t border-line py-7 text-[0.8125rem] leading-relaxed text-stone md:flex-row md:items-start md:justify-between md:gap-16">
          <p className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
            <EscapeWheel className="size-4 text-brass" />
            <span>© 2026 Échappement. A demonstration boutique.</span>
            <Link href="/privacy" className="link hover:text-ink">
              Privacy
            </Link>
            <Link href="/terms" className="link hover:text-ink">
              Terms
            </Link>
          </p>
          <p className="max-w-2xl md:text-right">
            Brand and model names belong to their owners and are used to describe the watches shown. Prices, stock and imagery are illustrative; no payment is taken.
          </p>
        </div>
      </div>
    </footer>
  );
}
