import { CountUp } from "@/components/count-up";
import { Reveal } from "@/components/reveal";
import { stats } from "@/lib/content";

export function Stats() {
  return (
    <section aria-labelledby="stats-title" className="border-t border-line">
      <div className="wrap py-14 md:py-24">
        <Reveal>
          <p className="tag flex items-center justify-end gap-2 text-muted" dir="ltr">
            <span className="text-accent">01</span>
            <span className="h-px w-6 bg-line" />
            <span>Since 2014</span>
          </p>
          <h2 id="stats-title" className="sr-only">
            پیوند در یک نگاه
          </h2>
        </Reveal>

        <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 md:mt-12 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i} className="flex flex-col gap-2 border-t border-line pt-6">
              <dt className="order-2 text-sm leading-6 text-muted md:text-base">{s.label}</dt>
              <dd
                dir={s.suffix === "٪" ? "ltr" : undefined}
                className={`order-1 flex items-baseline gap-1 text-4xl font-black tracking-tight md:text-6xl ${s.suffix === "٪" ? "justify-end" : ""}`}
              >
                <CountUp value={s.value} />
                <span className="text-accent">{s.suffix}</span>
              </dd>
            </Reveal>
          ))}
        </dl>
      </div>
    </section>
  );
}
