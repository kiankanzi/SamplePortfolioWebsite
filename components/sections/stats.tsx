import { CountUp } from "@/components/count-up";
import { Fluid } from "@/components/fluid";
import { Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow, PillLink } from "@/components/ui";
import { stats } from "@/lib/content";

/* A short statement and the numbers in glass, over the particle orbit rings. */
export function Stats({ withIntro = true, world = "rings", navLabel = "آمار" }: { withIntro?: boolean; world?: string; navLabel?: string }) {
  return (
    <ScrollPanel tone="glass" world={world} navLabel={navLabel} labelledBy="intro-title" className="mt-4 md:mt-6">
      <div className="wrap py-16 md:py-32">
        {withIntro ? (
          <>
            <Reveal>
              <Eyebrow index="01" label="Since 2014" />
            </Reveal>
            <Reveal
              as="h2"
              id="intro-title"
              delay={1}
              className="glow mt-6 max-w-[30ch] text-[clamp(1.7rem,3.3vw,3.75rem)] leading-[1.35] font-medium"
            >
              از 1393 طراحی، حرکت و کد را کنار هم می‌گذاریم تا سایت‌هایی بسازیم که هم دیده شوند و{" "}
              <span className="text-accent-bright">هم کار کنند.</span>
            </Reveal>
            <Reveal delay={2} className="mt-8">
              <PillLink href="/about" tone="light">
                رویکرد ما
              </PillLink>
            </Reveal>
          </>
        ) : (
          <h2 id="intro-title" className="sr-only">
            پیوند در یک نگاه
          </h2>
        )}

        <dl className={`grid grid-cols-2 gap-2 md:gap-3 lg:grid-cols-4 ${withIntro ? "mt-14 md:mt-24" : ""}`}>
          {stats.map((s, i) => (
            <Fluid key={s.label} depth={0.6 + (i % 2) * 0.4}>
              <div className="lg flex h-full flex-col gap-3 rounded-[var(--radius-stage)] p-5 md:p-7">
                <dt className="order-2 text-sm text-muted">{s.label}</dt>
                <dd dir="ltr" className="glow order-1 flex items-baseline justify-end gap-1 text-[clamp(2.5rem,5vw,5rem)] leading-none font-medium">
                  <CountUp value={s.value} />
                  <span className="text-accent-bright">{s.suffix}</span>
                </dd>
              </div>
            </Fluid>
          ))}
        </dl>
      </div>
    </ScrollPanel>
  );
}
