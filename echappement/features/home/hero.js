import { getImageProps } from "next/image";
import Link from "next/link";
import { Words } from "@/components/motion/words";
import { Drift } from "@/components/motion/scroll";
import { Pill } from "./parts";
import { photo } from "./photos";

/*
  The opening: one photograph from edge to edge and a few words in the dark half of it. Wide
  screens get the wide picture, upright ones a picture composed for them, and only one of the
  two is ever downloaded. The picture drifts a little behind the page as it leaves.
*/
export function Hero({ watch, stats }) {
  const common = { alt: "", sizes: "100vw", quality: 80 };
  const wide = getImageProps({ ...common, src: photo("hero-wide"), width: 2400, height: 1350 }).props;
  const { srcSet, ...tall } = getImageProps({ ...common, src: photo("hero-tall"), width: 1080, height: 1620 }).props;
  const upright = "(max-aspect-ratio: 1/1)";
  return (
    <section aria-labelledby="hero-title" className="dark-band relative isolate flex min-h-[100svh] flex-col overflow-hidden landscape:min-h-[max(100svh,34rem)]">
      <link rel="preload" as="image" imageSrcSet={wide.srcSet} imageSizes="100vw" media="(min-aspect-ratio: 1/1)" fetchPriority="high" />
      <link rel="preload" as="image" imageSrcSet={srcSet} imageSizes="100vw" media={upright} fetchPriority="high" />
      <Drift by={7} from="top" className="absolute inset-0 -z-10">
        <picture>
          <source media={upright} srcSet={srcSet} sizes="100vw" />
          <img
            {...tall}
            srcSet={wide.srcSet}
            loading="eager"
            fetchPriority="high"
            alt={watch ? `${watch.brand.name} ${watch.name} on dark stone` : "A diving watch on dark stone"}
            className="h-full w-full object-cover object-[64%_50%] portrait:object-[50%_0%]"
          />
        </picture>
      </Drift>
      {/* Upright screens: the words sit on the stone, which darkens to carry them, and the bar on the bracelet. */}
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-44 bg-linear-to-b from-paper to-transparent opacity-80 landscape:hidden" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[62%] bg-linear-to-t from-paper from-35% to-transparent landscape:hidden" />
      {/* Wide screens: only the lit stone in the foreground is held back, for the two captions on it. */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 hidden h-56 bg-linear-to-t from-paper from-20% to-transparent landscape:block" />

      <div className="shell flex flex-1 flex-col justify-end pb-20 pt-[calc(var(--header-h)+2rem)] landscape:justify-center sm:pb-36 landscape:pb-24">
        <p className="kicker text-ink-soft">Fine watches, explained</p>
        <h1 id="hero-title" className="display display-hero mt-5 lg:mt-7">
          <Words text="Time," className="block" /> <Words text="taken apart." className="block" />
        </h1>
        <p className="mt-6 max-w-[25rem] text-pretty text-[1.0625rem] leading-relaxed text-ink-soft lg:mt-8 lg:text-lg">
          {stats.products} references from {stats.brands} maisons. Any of them can be opened, turned and taken apart in 3D.
        </p>
        <div className="mt-8 flex flex-wrap gap-2 sm:gap-3 lg:mt-10">
          <Pill href="/watches" className="max-sm:px-5">Explore the watches</Pill>
          <Link href="#inside" className="btn btn-outline max-sm:px-5">
            See inside
          </Link>
        </div>
      </div>

      {watch && (
        <p className="shell absolute inset-x-0 bottom-8 hidden text-[0.8125rem] text-ink-soft lg:block">
          Pictured:{" "}
          <Link href={`/watches/${watch.slug}`} className="link text-ink hover:text-brass">
            {watch.brand.name} {watch.name}
          </Link>
        </p>
      )}
      <a href="#collections" className="absolute bottom-0 right-[var(--gutter)] hidden flex-col items-end gap-3 text-[0.8125rem] text-ink transition-colors hover:text-brass lg:landscape:flex">
        Scroll down
        <span aria-hidden className="h-10 w-px bg-current opacity-50" />
      </a>
    </section>
  );
}
