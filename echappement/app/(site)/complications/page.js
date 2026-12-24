import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getProductsWithFunctions } from "@/services/catalog";
import { PageIntro } from "@/components/layout/page-intro";
import { Words } from "@/components/motion/words";
import { LazyInstrument } from "@/features/complications/lazy";
import { formatPrice } from "@/lib/format";

export const metadata = {
  title: "Complications",
  description: "Five complications you can operate: a chronograph, a moon phase, a GMT, a perpetual calendar and a tourbillon, and the watches that carry them.",
};

const STATIONS = [
  {
    key: "chronograph",
    name: "Chronograph",
    line: "A stopwatch that borrows the watch’s own engine.",
    text: "Press the pusher and a clutch joins the seconds hand to the running gear train. Press again and it lets go. Reset drops small hammers onto heart-shaped cams, which throw every hand to zero at once, wherever it stands.",
    note: ["Tachymeter", "The scale on the bezel turns seconds into speed. Start at one kilometre marker, stop at the next, and read the number under the hand."],
    functions: ["Chronograph"],
    all: { href: "/collections/chronographs", label: "All chronographs" },
  },
  {
    key: "moon",
    name: "Moon phase",
    line: "The oldest calendar, on a disc of two moons.",
    text: "A lunar month lasts 29 days, 12 hours and 44 minutes. No whole number of gear teeth divides that exactly, so every moon phase is an approximation. The craft lies in how small the error is.",
    note: ["59 or 135", "The simple gear has 59 teeth, two months of 29½ days. A finer train built on 135 teeth stays true for more than a century."],
    functions: ["Moon phase"],
  },
  {
    key: "gmt",
    name: "GMT",
    line: "Two places at once, on one dial.",
    text: "A fourth hand goes round once in 24 hours instead of twelve. Leave it on home time, move the hour hand to where you land, and the colours of the bezel tell you whether home is asleep.",
    note: ["A third zone", "Turn the bezel by the difference in hours and the same hand reads another city, without touching the time."],
    functions: ["GMT", "Second time zone"],
    all: { href: "/collections/gmt-travel", label: "All travel watches" },
  },
  {
    key: "calendar",
    name: "Perpetual calendar",
    line: "A machine that remembers February.",
    text: "Inside is a cam that turns once in four years, with a notch for every month: shallow for 30 days, deep for 28, one a little less deep for the leap year. A lever feels the notch and pushes the date just far enough.",
    note: ["Try this", "Jump to 28 February and press the button. Then do the same in 2100, the one year the machine gets wrong."],
    functions: ["Perpetual calendar"],
  },
  {
    key: "tourbillon",
    name: "Tourbillon",
    line: "An answer to gravity, turning once a minute.",
    text: "In a pocket, a watch hangs upright all day and gravity always pulls the balance the same way. In 1801 Abraham-Louis Breguet patented a remedy: put the whole escapement in a cage and keep the cage turning.",
    note: ["What to look for", "The gold balance swings, the blued spring breathes, and the escape wheel at the rim rolls round a fixed gear. That rolling is what turns the cage."],
    functions: ["Tourbillon"],
  },
];

export default async function ComplicationsPage() {
  const watches = await Promise.all(STATIONS.map((s) => getProductsWithFunctions(s.functions, 4)));
  return (
    <>
      <PageIntro
        plate="complications"
        eyebrow="Complications"
        title="Anything beyond the time"
        lede="Watchmakers call every extra function a complication. Here are five of the great ones, working. Press the pushers, turn the bezel, run the calendar to the year 2100."
        crumbs={[{ label: "Home", href: "/" }, { label: "Complications" }]}
      >
        <nav aria-label="Complications on this page" className="mt-10">
          <ol className="flex flex-wrap gap-x-7 gap-y-2 text-sm">
            {STATIONS.map((s, i) => (
              <li key={s.key}>
                <a href={`#${s.key}`} className="flex min-h-11 items-center gap-2.5 text-ink-soft hover:text-ink">
                  <span className="num text-xs text-brass">{String(i + 1).padStart(2, "0")}</span>
                  <span className="link">{s.name}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </PageIntro>

      {STATIONS.map((s, i) => (
        <section key={s.key} id={s.key} aria-labelledby={`${s.key}-title`} className="relative overflow-x-clip py-24 lg:py-36">
          <div className="shell">
            <div aria-hidden className="sd-draw h-px bg-line" />
            <div className="grid gap-14 pt-10 lg:grid-cols-12 lg:gap-10">
              {/* The words stay beside the instrument while it is being used. */}
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-2 lg:col-start-8" : ""}`}>
                <div className="lg:sticky lg:top-[calc(var(--nav-h)+3rem)]">
                  <p className="eyebrow text-stone">
                    <span className="num mr-3">{String(i + 1).padStart(2, "0")}</span>
                    {s.name}
                  </p>
                  <h2 id={`${s.key}-title`} className="display display-md mt-6 text-balance">
                    <Words text={s.line} mode="lit" />
                  </h2>
                  <p className="mt-8 max-w-md text-ink-soft">{s.text}</p>
                  <dl className="mt-8 max-w-md border-l border-brass pl-5">
                    <dt className="text-sm text-ink">{s.note[0]}</dt>
                    <dd className="mt-1.5 text-sm text-ink-soft">{s.note[1]}</dd>
                  </dl>
                </div>
              </div>
              <div className={`lg:col-span-7 ${i % 2 ? "lg:order-1" : ""}`}>
                <LazyInstrument name={s.key} />
              </div>
            </div>

            {watches[i].length > 0 && (
              <div className="mt-20">
                <div className="flex flex-wrap items-baseline justify-between gap-4 border-t border-line pt-5">
                  <h3 className="text-sm text-ink-soft">In the boutique</h3>
                  {s.all && (
                    <Link href={s.all.href} className="link inline-flex items-center gap-2 text-sm">
                      {s.all.label} <ArrowUpRight className="size-4" aria-hidden />
                    </Link>
                  )}
                </div>
                <ul className="mt-6 grid gap-x-6 gap-y-4 sm:grid-cols-2 xl:grid-cols-4">
                  {watches[i].map((p) => (
                    <li key={p.id}>
                      <Link href={`/watches/${p.slug}`} className="group flex items-center gap-5">
                        <span className="relative block aspect-[4/5] w-24 shrink-0 tile rounded-control">
                          <Image src={p.mainImage} alt="" fill sizes="96px" className="zoom object-contain" />
                        </span>
                        <span className="min-w-0">
                          <span className="block text-xs text-stone">{p.brand.name}</span>
                          <span className="mt-1 block font-display text-lg leading-tight transition-colors group-hover:text-brass">{p.name}</span>
                          <span className="num mt-1.5 block text-xs text-ink-soft">{formatPrice(p.priceCents, p.currency)}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      ))}

      <section className="wash-end pb-24 pt-32 lg:pb-32 lg:pt-44">
        <div className="shell flex flex-wrap items-end justify-between gap-8">
          <h2 className="display display-md max-w-2xl text-balance">Seen one you would wear? An advisor can tell you how it is to live with.</h2>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-primary">
              Ask an advisor
            </Link>
            <Link href="/anatomy" className="btn btn-outline">
              See the parts
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
