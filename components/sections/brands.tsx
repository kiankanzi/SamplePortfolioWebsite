import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { ShowMore } from "@/components/show-more";
import { Eyebrow, RollText } from "@/components/ui";
import { brands, type Brand } from "@/lib/content";

const styles: Record<Brand["style"], string> = {
  "latin-bold": "font-sans text-xl md:text-2xl font-bold",
  "latin-light": "font-sans text-xl md:text-2xl font-light lowercase",
  "latin-mono": "font-mono text-lg md:text-xl font-medium tracking-[0.2em]",
  "fa-bold": "font-sans text-2xl md:text-3xl font-bold",
  "fa-light": "font-sans text-xl md:text-2xl font-light",
};

/* Placeholder wordmarks on a dark panel: swap for the clients' real logo files (SVG) later. */
export function Brands() {
  return (
    <ScrollPanel tone="ink" dark labelledBy="brands-title">
      <div className="wrap py-16 md:py-32">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Reveal>
              <Eyebrow index="02" label="Clients" light />
            </Reveal>
            <Reveal as="h2" id="brands-title" variant="lines" className="display-l mt-5">
              <Lines lines={["با ما کار کرده‌اند"]} />
            </Reveal>
          </div>
          <Reveal delay={1} className="max-w-xs text-sm leading-7 text-paper/55">
            از فروشگاه‌های تازه‌کار تا شرکت‌های فین‌تک.
          </Reveal>
        </div>

        <ShowMore
          limit={6}
          className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:mt-14 lg:grid-cols-6"
          items={brands.map((b, i) => (
            <Reveal key={b.name} variant="tilt" delay={i % 6} className="h-full">
              <div className="group flex h-24 items-center justify-center rounded-[0.9rem] bg-graphite text-paper/45 transition-colors duration-500 hover:bg-accent hover:text-paper md:h-36">
                <span dir="auto" className={styles[b.style]}>
                  <RollText>{b.name}</RollText>
                </span>
              </div>
            </Reveal>
          ))}
        />
      </div>
    </ScrollPanel>
  );
}
