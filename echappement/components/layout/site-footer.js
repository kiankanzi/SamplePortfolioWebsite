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
    <footer className="relative mt-auto border-t border-line bg-ink">
      <div className="shell grid gap-14 pb-10 pt-20 lg:grid-cols-12 lg:gap-10 lg:pt-28">
        <div className="lg:col-span-5">
          <p className="eyebrow text-gold">The Échappement letter</p>
          <h2 className="display display-sm mt-5 max-w-md text-balance">New arrivals and essays on watchmaking, four times a year.</h2>
          <NewsletterForm />
        </div>

        <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="eyebrow mb-5 text-muted">{col.title}</p>
              <ul className="space-y-3 text-[0.9375rem] text-ivory-dim">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="link hover:text-ivory">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="col-span-2 sm:col-span-3">
            <div className="grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
              <div>
                <p className="eyebrow mb-3 text-muted">Boutique</p>
                <address className="whitespace-pre-line text-sm not-italic leading-relaxed text-ivory-dim">{s.address}</address>
              </div>
              <div>
                <p className="eyebrow mb-3 text-muted">Client advisors</p>
                <p className="text-sm leading-relaxed text-ivory-dim">
                  <a href={`mailto:${s.contactEmail}`} className="link hover:text-ivory">{s.contactEmail}</a>
                  <br />
                  <a href={`tel:${s.contactPhone.replace(/\s+/g, "")}`} className="link num hover:text-ivory">{s.contactPhone}</a>
                  <br />
                  <span className="text-muted">{s.hours}</span>
                </p>
              </div>
              <div>
                <p className="eyebrow mb-3 text-muted">Follow</p>
                <ul className="space-y-1.5 text-sm text-ivory-dim">
                  {socials.map((x) => (
                    <li key={x.label}>
                      <a href={x.href} target="_blank" rel="noopener noreferrer" className="link hover:text-ivory">{x.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </nav>
      </div>

      <div className="shell overflow-hidden">
        <p aria-hidden className="display select-none whitespace-nowrap text-center text-[clamp(3rem,13.6vw,14.5rem)] leading-[0.8] tracking-[0.04em] text-surface-2 uppercase">
          Échappement
        </p>
      </div>

      <div className="shell flex flex-col gap-4 border-t border-line py-7 text-xs leading-relaxed text-muted md:flex-row md:items-center md:justify-between">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <EscapeWheel className="size-4 text-gold" />
          <span>© 2026 Échappement. A demonstration boutique.</span>
          <Link href="/privacy" className="link hover:text-ivory">
            Privacy
          </Link>
          <Link href="/terms" className="link hover:text-ivory">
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
