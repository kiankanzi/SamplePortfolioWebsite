import { Fluid } from "@/components/fluid";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { ShowMore } from "@/components/show-more";
import { Eyebrow, RollText } from "@/components/ui";
import { brands, type Brand } from "@/lib/content";
import { getT } from "@/lib/i18n-server";

const styles: Record<Brand["style"], string> = {
  "latin-bold": "font-sans text-xl md:text-2xl font-bold",
  "latin-light": "font-sans text-xl md:text-2xl font-light lowercase",
  "latin-mono": "font-mono text-lg md:text-xl font-medium tracking-[0.2em]",
  "fa-bold": "font-sans text-2xl md:text-3xl font-bold",
  "fa-light": "font-sans text-xl md:text-2xl font-light",
};

/* Placeholder wordmarks on glass tiles over the particle lattice. */
export async function Brands() {
  const t = await getT();
  return (
    <ScrollPanel tone="glass" world="lattice" navLabel={t.brandsSection.nav} labelledBy="brands-title" className="mt-4 md:mt-6">
      <div className="wrap py-16 md:py-32">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Reveal>
              <Eyebrow index="02" label="Clients" />
            </Reveal>
            <Reveal as="h2" id="brands-title" variant="lines" className="display-l glow mt-5">
              <Lines lines={[t.brandsSection.title]} />
            </Reveal>
          </div>
          <Reveal delay={1} className="max-w-xs text-sm leading-7 text-muted">
            {t.brandsSection.note}
          </Reveal>
        </div>

        <ShowMore
          limit={6}
          className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:mt-14 lg:grid-cols-6"
          items={brands.map((b, i) => (
            <Fluid key={b.name} depth={0.5 + (i % 3) * 0.25} className="h-full">
              <div className="lg group flex h-24 items-center justify-center rounded-[1rem] text-ink/45 transition-colors duration-500 hover:text-ink md:h-36">
                <span dir="auto" className={styles[b.style]}>
                  <RollText>{b.name}</RollText>
                </span>
              </div>
            </Fluid>
          ))}
        />
      </div>
    </ScrollPanel>
  );
}
