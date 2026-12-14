import Link from "next/link";
import { Logo } from "@/components/logo";
import { nav, site, socials } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="bg-ink text-paper">
      <div className="wrap py-10 md:py-14">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <Logo inverted />
          <nav aria-label="پیوندهای پانویس">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 text-paper/70">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-paper">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-paper/10 pt-6 text-sm text-paper/50 md:flex-row md:items-center md:justify-between">
          <p>© ۱۴۰۵ {site.name}</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {socials.map((item) => (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noreferrer" className="transition-colors hover:text-paper">
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${site.email}`} dir="ltr" className="transition-colors hover:text-paper">
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
