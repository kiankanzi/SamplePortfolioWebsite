import { CountUp } from "@/components/count-up";
import { Bauble } from "@/components/festive-decor";
import { Fluid } from "@/components/fluid";
import { Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow, PillLink } from "@/components/ui";
import { getHref, getT } from "@/lib/i18n-server";

/* A short statement and the numbers in glass, over the particle orbit rings. */
export async function Stats({ withIntro = true, world = "rings", navLabel }: { withIntro?: boolean; world?: string; navLabel?: string }) {
  const t = await getT();
  const href = await getHref();
  return (
    <ScrollPanel tone="glass" world={world} navLabel={navLabel ?? t.stats.nav} labelledBy="intro-title" className="mt-4 md:mt-6">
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
              {t.stats.intro}
              <span className="text-accent-bright">{t.stats.introAccent}</span>
            </Reveal>
            <Reveal delay={2} className="mt-8">
              <PillLink href={href("/about")} tone="light">
                {t.stats.approach}
              </PillLink>
            </Reveal>
          </>
        ) : (
          <h2 id="intro-title" className="sr-only">
            {t.stats.srTitle}
          </h2>
        )}

        <dl className={`grid grid-cols-2 gap-2 md:gap-3 lg:grid-cols-4 ${withIntro ? "mt-14 md:mt-24" : ""}`}>
          {t.stats.items.map((s, i) => (
            // Each card is the <dl>'s own group (div > dt + dd), and the glass itself.
            <Fluid key={s.label} depth={0.6 + (i % 2) * 0.4} className="lg flex h-full flex-col gap-3 rounded-[var(--radius-stage)] p-5 md:p-7">
              <Bauble tone={(["red", "gold", "green", "blue"] as const)[i % 4]} drop={i % 2 ? 26 : 12} className="absolute top-0 [inset-inline-end:1.1rem]" />
              <dt className="order-2 text-sm text-muted">{s.label}</dt>
              <dd
                dir="ltr"
                className={`glow order-1 flex items-baseline gap-1 text-[clamp(2.5rem,5vw,5rem)] leading-none font-medium ${t.dir === "rtl" ? "justify-end" : "justify-start"}`}
              >
                <CountUp value={s.value} />
                <span className="text-accent-bright">{s.suffix}</span>
              </dd>
            </Fluid>
          ))}
        </dl>
      </div>
    </ScrollPanel>
  );
}
