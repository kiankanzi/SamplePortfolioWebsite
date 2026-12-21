import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getProductIndex, getProductsBySlugs } from "@/services/catalog";
import { AVAILABILITY_LABELS, MOVEMENT_LABELS, formatMm, formatPowerReserve, formatPrice, formatWaterResistance, formatFrequency } from "@/lib/format";
import { CompareControls } from "@/features/compare/compare-controls";

export const metadata = {
  title: "Compare",
  description: "Up to three watches side by side: movement, case, water resistance, power reserve and price.",
};

const ROWS = [
  ["Price", (p) => formatPrice(p.priceCents, p.currency)],
  ["Availability", (p) => AVAILABILITY_LABELS[p.availability]],
  ["Movement", (p) => MOVEMENT_LABELS[p.movementType]],
  ["Calibre", (p) => p.calibre],
  ["Power reserve", (p) => formatPowerReserve(p.powerReserveHours)],
  ["Frequency", (p) => formatFrequency(p.frequencyVph)],
  ["Case", (p) => p.caseMaterial],
  ["Diameter", (p) => formatMm(p.caseDiameterMm)],
  ["Thickness", (p) => formatMm(p.caseThicknessMm)],
  ["Water resistance", (p) => formatWaterResistance(p.waterResistanceM)],
  ["Dial", (p) => p.dialColor],
  ["Crystal", (p) => p.crystal],
  ["Strap", (p) => p.strapMaterial],
  ["Functions", (p) => p.functions.join(", ")],
  ["Introduced", (p) => p.releaseYear],
];

async function Table({ searchParams }) {
  const sp = await searchParams;
  const slugs = String(sp.w ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter((s) => /^[a-z0-9-]{1,160}$/.test(s))
    .slice(0, 3);
  const [products, index] = await Promise.all([getProductsBySlugs(slugs), getProductIndex()]);
  return (
    <>
      <CompareControls index={index} slugs={products.map((p) => p.slug)} />
      {products.length === 0 ? (
        <p className="mt-16 max-w-lg text-ivory-dim">
          Choose up to three watches above, or use &ldquo;Compare&rdquo; on any watch in the{" "}
          <Link href="/watches" className="link-static link text-ivory">
            collection
          </Link>
          .
        </p>
      ) : (
        <div className="mt-12 overflow-x-auto" data-lenis-prevent>
          <table className="w-full min-w-[44rem] table-fixed border-collapse text-left">
            <caption className="sr-only">Comparison of {products.map((p) => `${p.brand.name} ${p.name}`).join(", ")}</caption>
            <thead>
              <tr>
                <th scope="col" className="w-40 align-bottom sm:w-52">
                  <span className="sr-only">Specification</span>
                </th>
                {products.map((p) => (
                  <th key={p.id} scope="col" className="px-4 pb-8 align-bottom font-normal">
                    <Link href={`/watches/${p.slug}`} className="group block">
                      <span className="relative block aspect-[4/5] bg-surface">
                        {p.mainImage && <Image src={p.mainImage} alt="" fill sizes="(min-width: 1024px) 25vw, 40vw" className="object-contain transition-transform duration-700 group-hover:scale-[1.03]" />}
                      </span>
                      <span className="eyebrow mt-4 block text-muted">{p.brand.name}</span>
                      <span className="mt-2 block font-display text-xl group-hover:text-gold-soft">{p.name}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, fn]) => {
                const values = products.map((p) => String(fn(p) ?? "—"));
                const differ = new Set(values).size > 1;
                return (
                  <tr key={label} className="border-t border-line">
                    <th scope="row" className="py-4 pr-4 align-top text-sm font-normal text-muted">
                      {label}
                    </th>
                    {values.map((v, i) => (
                      <td key={products[i].id} className={`num px-4 py-4 align-top text-sm ${differ ? "text-ivory" : "text-ivory-dim"}`}>
                        {v}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p className="mt-6 text-xs text-muted">Values that differ are shown brighter. Prices are demonstration values.</p>
        </div>
      )}
    </>
  );
}

export default function ComparePage({ searchParams }) {
  return (
    <>
      <header className="shell pb-10 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <p className="eyebrow text-gold">Side by side</p>
        <h1 className="display display-lg mt-5">Compare</h1>
      </header>
      <section className="shell pb-28">
        <Suspense fallback={<div className="h-96" />}>
          <Table searchParams={searchParams} />
        </Suspense>
      </section>
    </>
  );
}
