import Image from "next/image";
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { Words } from "@/components/motion/words";

/*
  The opening screen: one still render, the title and the way in. No client JavaScript and no
  3D, so it is complete as soon as its picture arrives. The title rises once; nothing loops.
*/
export function Hero({ name, stats }) {
  return (
    <section aria-labelledby="hero-title" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden landscape:lg:min-h-[max(100svh,40rem)]">
      <div aria-hidden className="hero-light absolute inset-0 -z-20" />
      <div className="absolute left-1/2 top-[31.5%] -z-10 aspect-[4/5] h-[53.1%] -translate-x-1/2 -translate-y-1/2 landscape:left-[70%] landscape:top-1/2 landscape:h-full">
        <Image src="/editorial/hero.webp" alt={`${name}, rendered in the studio`} fill priority fetchPriority="high" sizes="(orientation: landscape) 80vh, 55vh" className="object-contain" />
      </div>
      {/* Phones: the text sits on a floor of paper. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[60%] bg-linear-to-t from-paper from-80% to-paper/0 landscape:hidden" />

      <div className="shell flex flex-1 flex-col justify-end pb-8 pt-[calc(var(--header-h)+1rem)] landscape:justify-center">
        <p className="eyebrow text-stone">Fine watches, explained</p>
        <h1 id="hero-title" className="display display-xl mt-4 lg:mt-5">
          <Words text="Time," className="block" /> <Words text="taken apart." className="block" />
        </h1>
        <p className="lede mt-6 max-w-md text-pretty">Twelve maisons, ninety-six references, each one shown to its last screw.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/watches" className="btn btn-primary">
            Explore the watches
          </Link>
          <Link href="/design" className="btn btn-outline max-sm:hidden">
            Design your own
          </Link>
        </div>
      </div>

      <div className="shell">
        <div className="flex items-center justify-between gap-6 border-t border-line py-3 text-xs text-stone lg:justify-start lg:gap-16">
          <dl className="flex gap-6 sm:gap-10">
            {stats.map(([label, value], i) => (
              <div key={label} className={`flex items-baseline gap-2 ${i === 2 ? "max-sm:hidden" : ""}`}>
                <dt className="sr-only">{label}</dt>
                <dd className="num font-display text-lg leading-none text-ink">{value}</dd>
                <span aria-hidden>{label}</span>
              </div>
            ))}
          </dl>
          <a href="#featured" className="eyebrow flex min-h-11 items-center gap-2.5 text-ink-soft transition-colors hover:text-ink">
            Scroll <ArrowDown className="size-4 text-brass" strokeWidth={1.4} aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}
