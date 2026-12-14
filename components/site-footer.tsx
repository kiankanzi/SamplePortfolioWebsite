"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NextPage } from "@/components/next-page";
import { RollText } from "@/components/ui";
import { nav, nextPage, site, socials } from "@/lib/content";

/* Short footer (after lusion.co): small columns, back-to-top, then the next-page band. */
export function SiteFooter() {
  const pathname = usePathname();
  const next = nextPage[pathname] ?? nextPage["/"];

  return (
    <footer>
      <div className="wrap pt-10 pb-6 md:pt-20 md:pb-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 text-sm md:grid-cols-12">
          <div className="col-span-2 max-md:hidden md:col-span-5">
            <p className="max-w-xs text-xl leading-snug font-medium md:text-2xl">
              طراحی و ساخت وب‌سایت، از ایده تا انتشار.
            </p>
          </div>
          <ul className="space-y-1.5 md:col-span-2">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="group text-muted hover:text-ink">
                  <RollText>{item.label}</RollText>
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-1.5 md:col-span-2">
            {socials.map((item) => (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noreferrer" className="group text-muted hover:text-ink">
                  <RollText>{item.label}</RollText>
                </a>
              </li>
            ))}
          </ul>
          <div className="col-span-2 space-y-1.5 text-muted md:col-span-3">
            <a href={`mailto:${site.email}`} dir="ltr" className="block text-right text-ink hover:underline">
              {site.email}
            </a>
            <p>{site.address}</p>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-line pt-5 text-xs text-muted md:mt-10">
          <p>© 1405 {site.name}</p>
          <button
            type="button"
            onClick={() => (window.__lenis ? window.__lenis.scrollTo(0) : window.scrollTo({ top: 0, behavior: "smooth" }))}
            aria-label="بازگشت به بالای صفحه"
            className="flex size-10 items-center justify-center rounded-full bg-ink text-paper transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-accent"
          >
            ↑
          </button>
        </div>
      </div>
      <NextPage href={next.href} label={next.label} />
    </footer>
  );
}
