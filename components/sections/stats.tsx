import { CountUp } from "@/components/count-up";
import { Lines, Reveal } from "@/components/reveal";
import { Eyebrow, PillLink } from "@/components/ui";
import { stats } from "@/lib/content";

/* Large headline with line masks, a statement, then the numbers (after lusion.co's intro). */
export function Stats({ withIntro = true }: { withIntro?: boolean }) {
  return (
    <section aria-labelledby="intro-title" className="wrap py-14 md:py-36">
      {withIntro ? (
        <>
          <Reveal>
            <Eyebrow index="01" label="Since 2014" />
          </Reveal>
          <Reveal as="h2" id="intro-title" variant="lines" className="display-xl mt-6">
            <Lines lines={["برند شما را", "به دنیا وصل می‌کنیم"]} />
          </Reveal>
          <div className="mt-10 grid md:mt-14 md:grid-cols-12">
            <Reveal className="md:col-span-5 md:col-start-8">
              <p className="statement text-muted">
                از ۱۳۹۳ طراحی، حرکت و کد را کنار هم می‌گذاریم تا سایت‌هایی بسازیم که هم دیده شوند و هم کار کنند.
              </p>
              <PillLink href="/about" tone="paper" className="mt-6">
                رویکرد ما
              </PillLink>
            </Reveal>
          </div>
        </>
      ) : (
        <h2 id="intro-title" className="sr-only">
          پیوند در یک نگاه
        </h2>
      )}

      <dl className={`grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 ${withIntro ? "mt-12 md:mt-28" : ""}`}>
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i} className="flex flex-col gap-2 border-t border-ink/15 pt-5">
            <dt className="order-2 text-sm text-muted">{s.label}</dt>
            <dd
              dir={s.suffix === "٪" ? "ltr" : undefined}
              className={`order-1 flex items-baseline gap-1 text-[clamp(2.5rem,5vw,5rem)] leading-none font-medium ${s.suffix === "٪" ? "justify-end" : ""}`}
            >
              <CountUp value={s.value} />
              <span className="text-accent">{s.suffix}</span>
            </dd>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
