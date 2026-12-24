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
    <footer className="relative mt-auto bg-linen pb-[var(--tray-h,0px)]">
      <div className="shell grid gap-14 pb-12 pt-20 lg:grid-cols-12 lg:gap-10 lg:pt-24">
        <div className="lg:col-span-5">
          <h2 className="display display-sm max-w-md text-balance">New arrivals and essays on watchmaking, four times a year.</h2>
          <NewsletterForm />
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="mb-5 font-display text-base font-medium text-ink">{col.title}</p>
              <ul className="space-y-1 text-[0.9375rem] text-ink-soft sm:space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link hover:text-ink max-sm:inline-block max-sm:py-1.5">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3">
            <div className={`grid gap-8 border-t border-line pt-8 ${socials.length ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
              <div>
                <p className="mb-3 font-display text-base font-medium text-ink">Visit</p>
                <address className="whitespace-pre-line text-sm not-italic leading-relaxed text-ink-soft">{s.address}</address>
              </div>
              <div>
                <p className="mb-3 font-display text-base font-medium text-ink">Client advisors</p>
                <p className="text-sm leading-relaxed text-ink-soft">
                  <a href={`mailto:${s.contactEmail}`} className="link hover:text-ink">{s.contactEmail}</a>
                  <br />
                  <a href={`tel:${s.contactPhone.replace(/\s+/g, "")}`} className="link num hover:text-ink">{s.contactPhone}</a>
                  <br />
                  <span className="text-stone">{s.hours}</span>
                </p>
              </div>
              {socials.length > 0 && (
                <div>
                  <p className="mb-3 font-display text-base font-medium text-ink">Follow</p>
                  <ul className="space-y-1.5 text-sm text-ink-soft">
                    {socials.map((x) => (
                      <li key={x.label}>
                        <a href={x.href} target="_blank" rel="noopener noreferrer" className="link hover:text-ink">{x.label}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </nav>
      </div>

      <div className="shell flex flex-col gap-4 mt-4 border-t border-line py-7 text-sm leading-relaxed text-stone md:flex-row md:items-center md:justify-between">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
    </footer>
  );
}
