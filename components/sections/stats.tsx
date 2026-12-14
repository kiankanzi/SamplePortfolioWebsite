import { CountUp } from "@/components/count-up";
import { SectionHeading } from "@/components/section-heading";
import { stats } from "@/lib/content";

export function Stats() {
  return (
    <section aria-labelledby="stats-title" className="border-t border-line">
      <div className="wrap py-24 md:py-32">
        <SectionHeading
          id="stats-title"
          index="01"
          label="Studio in numbers"
          title={
            <>
              از ۱۳۹۳ تا امروز، کنار برندهایی بوده‌ایم که می‌خواستند{" "}
              <span className="text-muted">آنلاین جدی‌تر دیده شوند.</span>
            </>
          }
        />

        <dl className="mt-16 grid grid-cols-2 gap-px overflow-hidden border-y border-line bg-line md:mt-20 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col gap-3 bg-paper py-8 pe-6 md:py-10 [&:nth-child(even)]:ps-6 lg:[&:not(:first-child)]:ps-8">
              <dt className="order-2 max-w-[14rem] leading-7 text-muted">{s.label}</dt>
              <dd dir={s.suffix === "٪" ? "ltr" : undefined} className={`order-1 flex items-baseline gap-1 ${s.suffix === "٪" ? "justify-end" : ""} text-5xl font-black tracking-tight md:text-6xl lg:text-7xl`}>
                <CountUp value={s.value} />
                <span className="text-accent">{s.suffix}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
