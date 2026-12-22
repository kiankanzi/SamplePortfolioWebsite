import { Suspense } from "react";
import Link from "next/link";
import { getFeaturedProducts, getProduct, getProductIndex } from "@/services/catalog";
import { dialCaption, formatPrice } from "@/lib/format";
import { AnatomyViewer } from "@/features/watch3d/anatomy-viewer";
import { WatchPicker } from "@/features/watch3d/watch-picker";

export const metadata = {
  title: "3D atelier",
  description: "Turn, zoom and take apart any watch in the boutique, component by component.",
};

async function Atelier({ searchParams }) {
  const sp = await searchParams;
  const [index, featured] = await Promise.all([getProductIndex(), getFeaturedProducts(1)]);
  const requested = typeof sp.watch === "string" ? sp.watch : null;
  const slug = index.some((p) => p.slug === requested) ? requested : (featured[0]?.slug ?? index[0]?.slug);
  const product = slug ? await getProduct(slug) : null;
  if (!product) return <p className="shell py-20 text-ink-soft">The catalogue is empty.</p>;
  return (
    <>
      <div className="shell flex flex-wrap items-end justify-between gap-6 pb-6">
        <WatchPicker products={index} current={product.slug} />
        <p className="text-sm text-ink-soft">
          <span className="num">{formatPrice(product.priceCents)}</span>
          <span className="mx-3 text-stone">·</span>
          <Link href={`/watches/${product.slug}`} className="link-static link hover:text-ink">
            View this watch
          </Link>
        </p>
      </div>
      <div className="border-y border-line">
        <AnatomyViewer
          key={product.slug}
          appearance={product.appearance}
          sizeMm={product.caseDiameterMm}
          caption={dialCaption(product)}
          model3d={product.model3d}
          poster={product.mainImage}
          posterAlt={`${product.brand.name} ${product.name}`}
          title={`${product.brand.name} ${product.name}`}
        />
      </div>
    </>
  );
}

export default function ViewerPage({ searchParams }) {
  return (
    <>
      <header className="shell pb-10 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <p className="eyebrow text-stone">3D atelier</p>
        <h1 className="display display-lg mt-5 max-w-4xl text-balance">Open any watch on the bench</h1>
        <p className="lede mt-6 max-w-2xl">
          Every reference in the boutique is built as eleven separate components. Turn it, zoom in, open it front to back and
          read what each part does. The models are interpretations for study, not replicas of the maisons&rsquo; calibres.
        </p>
      </header>
      <Suspense fallback={<div className="skeleton aspect-[4/3] border-y border-line" aria-hidden />}>
        <Atelier searchParams={searchParams} />
      </Suspense>
      <section className="shell grid gap-10 py-20 md:grid-cols-3">
        {[
          ["Turn and zoom", "Drag to orbit the watch, pinch or scroll to come closer. The four angle buttons set the camera for you."],
          ["Open it", "Press “Open the watch”, or scrub the slider, to separate the eleven components in the order a watchmaker would."],
          ["Read the parts", "Choose a component in the index or on the watch itself. The rest of the watch steps back while you read."],
        ].map(([t, d]) => (
          <div key={t} className="border-t border-line pt-6">
            <h2 className="display display-sm">{t}</h2>
            <p className="mt-3 text-sm text-ink-soft">{d}</p>
          </div>
        ))}
      </section>
    </>
  );
}
