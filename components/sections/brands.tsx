import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { ShowMore } from "@/components/show-more";
import { brands, type Brand } from "@/lib/content";

const styles: Record<Brand["style"], string> = {
  "latin-bold": "font-sans text-xl md:text-2xl font-extrabold tracking-tight",
  "latin-light": "font-sans text-xl md:text-2xl font-light tracking-wide lowercase",
  "latin-mono": "font-mono text-lg md:text-xl font-semibold tracking-[0.25em]",
  "fa-bold": "font-sans text-2xl md:text-3xl font-black",
  "fa-light": "font-sans text-xl md:text-2xl font-light",
};

/* Placeholder wordmarks: swap for the clients' real logo files (SVG) later. */
export function Brands() {
  return (
    <section aria-labelledby="brands-title" className="bg-surface">
      <div className="wrap py-14 md:py-24">
        <Reveal>
          <SectionHeading id="brands-title" index="02" label="Clients" title="با ما کار کرده‌اند" />
        </Reveal>

        <ShowMore
          limit={6}
          className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-3 md:mt-12 lg:grid-cols-6"
          itemClassName="bg-paper"
          items={brands.map((b, i) => (
            <Reveal key={b.name} delay={i % 6} className="h-full">
              <div className="group relative flex h-24 items-center justify-center md:h-36">
                <span
                  dir="auto"
                  className={`text-faint transition-colors duration-300 group-hover:text-ink ${styles[b.style]}`}
                >
                  {b.name}
                </span>
                <span className="absolute inset-x-0 bottom-0 h-0.5 origin-right scale-x-0 bg-accent transition-transform duration-300 ease-out-soft group-hover:scale-x-100" />
              </div>
            </Reveal>
          ))}
        />
      </div>
    </section>
  );
}
