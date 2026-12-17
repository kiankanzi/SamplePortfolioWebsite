import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Lines } from "@/components/reveal";
import { Eyebrow, PillLink } from "@/components/ui";
import { getHref, getT, pageTitle } from "@/lib/i18n-server";

/*
  The "page not found" page. The static export has no server to answer unknown
  addresses, so Apache serves this page for them (ErrorDocument in public/.htaccess),
  in Persian or English by the address.
*/
export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: await pageTitle(t.notFound.title), robots: { index: false, follow: true } };
}

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export default async function NotFoundPage() {
  const t = await getT();
  const href = await getHref();
  return (
    <section data-world="stars" data-label={t.notFound.title} className="wrap flex min-h-svh flex-col justify-end pt-28 pb-24 md:pt-40 md:pb-28">
      <div className="enter" style={order(3)}>
        <Eyebrow index="404" label="Not found" />
      </div>
      <h1 className="display-xl glow enter-lines mt-6" style={order(4)}>
        <Lines lines={t.notFound.lines} />
      </h1>
      <div className="mt-10 grid md:mt-14 md:grid-cols-12">
        <div className="enter md:col-span-5 md:col-start-8" style={order(6)}>
          <p className="statement text-muted">{t.notFound.text}</p>
          <PillLink href={href("/")} tone="accent" className="mt-6">
            {t.ui.home}
          </PillLink>
        </div>
      </div>
    </section>
  );
}
