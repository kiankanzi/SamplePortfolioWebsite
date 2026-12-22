import Image from "next/image";
import Link from "next/link";
import { PageIntro } from "@/components/layout/page-intro";
import { getStats } from "@/services/catalog";
import { getSettings } from "@/services/settings";

export const metadata = {
  title: "About",
  description: "Échappement is an independent boutique for fine watches, and a demonstration of how such a boutique could work online.",
};

const PRINCIPLES = [
  ["Fewer, better", "Eight references from each maison, chosen for what they say about the house: its founding idea, its finest movement, the watch it is remembered for."],
  ["Shown honestly", "Every watch is drawn from its specifications and shown from four angles, and its movement can be opened in 3D. Nothing is retouched to flatter."],
  ["Advice before checkout", "A reservation starts a conversation. A client advisor confirms availability, payment and insured delivery with you personally."],
];

export default async function AboutPage() {
  const [stats, settings] = await Promise.all([getStats(), getSettings()]);
  return (
    <>
      <PageIntro plate="about" eyebrow="About" title="Named after the part that keeps time honest" crumbs={[{ label: "Home", href: "/" }, { label: "About" }]} />
      <section className="shell grid gap-12 py-20 lg:grid-cols-12 lg:py-32">
        <div className="sd-unveil relative aspect-[4/3] bg-surface lg:col-span-6">
          <Image src="/editorial/anatomy-exploded.webp" alt="A watch taken apart into its components" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" />
        </div>
        <div className="prose-lux space-y-5 lg:col-span-5 lg:col-start-8">
          <p>
            The escapement, <em>l&rsquo;échappement</em>, is the small mechanism that lets a watch&rsquo;s stored energy escape in
            perfectly even steps. Without it, the mainspring would unwind in seconds. With it, the hands move at the pace of the
            day.
          </p>
          <p>
            {settings.siteName} is built on the same idea: restraint in service of precision. We carry {stats.brands} maisons and{" "}
            {stats.products} references, and we explain each one as carefully as we would across a counter in Geneva.
          </p>
          <p>
            This boutique is a demonstration. The maisons and models are real, but prices and stock are illustrative, no payment
            is taken, and {settings.siteName} has no affiliation with the brands shown. Their names are used only to identify
            their watches.
          </p>
        </div>
      </section>
      <section className="border-t border-line bg-ink py-24">
        <div className="shell sd-cards grid gap-10 md:grid-cols-3">
          {PRINCIPLES.map(([t, d]) => (
            <div key={t} className="border-t border-line pt-6">
              <h2 className="display display-sm">{t}</h2>
              <p className="mt-4 text-sm leading-relaxed text-ivory-dim">{d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="shell flex flex-wrap items-center justify-between gap-8 py-24">
        <p className="display display-md max-w-2xl text-balance">Visit, write, or call. An advisor will answer.</p>
        <div className="flex flex-wrap gap-4">
          <Link href="/contact" className="btn btn-primary">
            Contact the concierge
          </Link>
          <Link href="/brands" className="btn btn-outline">
            Meet the maisons
          </Link>
        </div>
      </section>
    </>
  );
}
