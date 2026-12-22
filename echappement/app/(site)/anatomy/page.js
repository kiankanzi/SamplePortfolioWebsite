import Link from "next/link";
import { getFeaturedProducts } from "@/services/catalog";
import { dialCaption } from "@/lib/format";
import { PARTS } from "@/features/watch3d/parts";
import { AnatomyViewer } from "@/features/watch3d/anatomy-viewer";

export const metadata = {
  title: "Anatomy of a watch",
  description: "Eleven components, from sapphire crystal to balance wheel, explained one by one in an interactive exploded view.",
};

const ENERGY = [
  ["Mainspring", "Winding the crown, or the swing of the rotor, coils a long spring inside the barrel. It holds the watch's energy, often for two to three days."],
  ["Gear train", "The barrel turns slowly. Four wheels step its motion up, so that one turn of the barrel becomes many turns of the seconds wheel."],
  ["Escapement", "The escape wheel and pallet fork let the train advance one tooth at a time. This is the tick you hear, and the échappement this boutique is named after."],
  ["Balance", "The balance wheel and hairspring swing back and forth at a fixed rate, usually four times a second. Each swing unlocks the escapement once."],
  ["Hands", "The motion works under the dial divide the train's turning into hours and minutes, and the hands show the result."],
];

export default async function AnatomyPage() {
  const [flagship] = await getFeaturedProducts(1);
  return (
    <>
      <header className="shell pb-12 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
        <p className="eyebrow text-stone">Anatomy</p>
        <h1 className="display display-xl mt-5 max-w-6xl text-balance">Eleven parts, one heartbeat</h1>
        <p className="lede mt-8 max-w-2xl">
          A mechanical watch is a small machine that stores energy and lets it go at a perfectly even pace. Open it below, front
          to back, and see where each part sits and what it does.
        </p>
      </header>

      {flagship && (
        <section className="border-y border-line" aria-label="Interactive exploded view">
          <AnatomyViewer
            appearance={flagship.appearance}
            sizeMm={flagship.caseDiameterMm}
            caption={dialCaption(flagship)}
            poster="/editorial/anatomy-exploded.webp"
            posterAlt="A watch taken apart into its eleven components"
            title="Exploded view"
          />
        </section>
      )}

      <section className="shell py-24 lg:py-32" aria-labelledby="energy">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-stone">How it works</p>
            <h2 id="energy" className="display display-md mt-4">
              The path of energy
            </h2>
          </div>
          <ol className="lg:col-span-7 lg:col-start-6">
            {ENERGY.map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[3rem_1fr] gap-4 border-t border-line py-8 last:border-b">
                <span className="num font-display text-2xl font-light text-brass">{i + 1}</span>
                <div>
                  <h3 className="display display-sm">{title}</h3>
                  <p className="mt-3 text-ink-soft">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-line bg-linen py-24 lg:py-32" aria-labelledby="glossary">
        <div className="shell">
          <p className="eyebrow text-stone">Glossary</p>
          <h2 id="glossary" className="display display-md mt-5">
            The components
          </h2>
          <dl className="mt-14 grid gap-x-12 md:grid-cols-2">
            {PARTS.map((p, i) => (
              <div key={p.key} id={p.key} className="scroll-mt-28 border-t border-line py-8">
                <dt className="flex items-baseline gap-4">
                  <span className="num eyebrow text-stone">{String(i + 1).padStart(2, "0")}</span>
                  <span className="display display-sm">{p.name}</span>
                </dt>
                <dd className="mt-3 pl-10">
                  <p className="text-sm text-brass">{p.material}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">{p.description}</p>
                </dd>
              </div>
            ))}
          </dl>
          <div className="mt-16 flex flex-wrap gap-4">
            <Link href="/viewer" className="btn btn-primary">
              Open any watch in 3D
            </Link>
            <Link href="/journal" className="btn btn-outline">
              Read the journal
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
