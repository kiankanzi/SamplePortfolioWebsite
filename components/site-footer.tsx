import Link from "next/link";
import { Logo } from "@/components/logo";
import { nav, site, socials } from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="wrap pt-20 pb-10 md:pt-28">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-6">
            <Logo inverted />
            <p className="mt-6 max-w-sm leading-8 text-paper/60">
              طراحی و توسعهٔ وب‌سایت برای کسب‌وکارهایی که می‌خواهند آنلاین
              جدی دیده شوند.
            </p>
            <a
              href={`mailto:${site.email}`}
              dir="ltr"
              className="mt-8 inline-block text-2xl font-medium text-paper underline decoration-paper/25 underline-offset-8 transition-colors hover:decoration-accent md:text-3xl"
            >
              {site.email}
            </a>
          </div>

          <div className="md:col-span-2">
            <h2 className="tag text-paper/40">Pages</h2>
            <ul className="mt-5 space-y-3">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-paper/75 transition-colors hover:text-paper"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="tag text-paper/40">Social</h2>
            <ul className="mt-5 space-y-3">
              {socials.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="text-paper/75 transition-colors hover:text-paper"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h2 className="tag text-paper/40">Studio</h2>
            <ul className="mt-5 space-y-3 text-paper/75">
              <li>{site.address}</li>
              <li dir="ltr" className="text-right">
                {site.phone}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col-reverse items-start justify-between gap-4 border-t border-paper/10 pt-8 text-sm text-paper/45 md:flex-row md:items-center">
          <p>© ۱۴۰۵ {site.name}. تمامی حقوق محفوظ است.</p>
          <p className="tag text-paper/35">Built with Next.js</p>
        </div>
      </div>

      <p
        aria-hidden="true"
        className="pointer-events-none -mb-[0.32em] select-none text-center text-[34vw] leading-none font-black text-paper/[0.04] md:text-[22vw]"
      >
        {site.name}
      </p>
    </footer>
  );
}
