import { SectionHeading } from "@/components/section-heading";
import { brands, type Brand } from "@/lib/content";

const styles: Record<Brand["style"], string> = {
  "latin-bold": "font-sans text-2xl font-extrabold tracking-tight",
  "latin-light": "font-sans text-2xl font-light tracking-wide lowercase",
  "latin-mono": "font-mono text-xl font-semibold tracking-[0.25em]",
  "fa-bold": "font-sans text-3xl font-black",
  "fa-light": "font-sans text-2xl font-light",
};

/* Placeholder wordmarks: swap for the clients' real logo files (SVG) later. */
export function Brands() {
  return (
    <section aria-labelledby="brands-title" className="bg-surface">
      <div className="wrap py-24 md:py-32">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            id="brands-title"
            index="02"
            label="Clients"
            title="برندهایی که با ما کار کرده‌اند"
          >
            از فروشگاه‌های تازه‌کار تا شرکت‌های فین‌تک؛ با بیشتر آن‌ها بیش از
            یک پروژه انجام داده‌ایم.
          </SectionHeading>
        </div>

        <ul className="mt-14 grid grid-cols-2 overflow-hidden rounded-3xl border border-line bg-paper sm:grid-cols-3 lg:grid-cols-6">
          {brands.map((b) => (
            <li
              key={b.name}
              className="group relative -mb-px -ml-px flex h-32 items-center justify-center border-b border-l border-line md:h-40"
            >
              <span
                dir="auto"
                className={`text-faint transition-colors duration-300 group-hover:text-ink ${styles[b.style]}`}
              >
                {b.name}
              </span>
              <span className="absolute inset-x-0 bottom-0 h-0.5 origin-right scale-x-0 bg-accent transition-transform duration-300 ease-out-soft group-hover:scale-x-100" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
