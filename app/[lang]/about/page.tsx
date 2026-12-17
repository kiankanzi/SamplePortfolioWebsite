import type { Metadata } from "next";
import { Suspense, type CSSProperties } from "react";
import { Fluid } from "@/components/fluid";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Stats } from "@/components/sections/stats";
import { Eyebrow, PillLink } from "@/components/ui";
import { getHref, getT, alternatesFor, pageTitle } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: await pageTitle(t.meta.about.title), description: t.meta.about.description, alternates: await alternatesFor("/about") };
}

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export default async function AboutPage() {
  const t = await getT();
  const href = await getHref();
  return (
    <>
      <section data-world="rings" data-label={t.about.nav} className="wrap flex min-h-svh flex-col justify-end pt-28 pb-24 md:pt-40 md:pb-28">
        <div className="enter" style={order(3)}>
          <Eyebrow index="00" label="About" />
        </div>
        <h1 className="display-xl glow enter-lines mt-6" style={order(4)}>
          <Lines lines={t.about.lines} />
        </h1>
        <div className="mt-10 grid md:mt-14 md:grid-cols-12">
          <div className="enter md:col-span-5 md:col-start-8" style={order(6)}>
            <p className="statement text-muted">{t.about.statement}</p>
            <PillLink href={href("/#contact")} tone="accent" className="mt-6">
              {t.ui.startProject}
            </PillLink>
          </div>
        </div>
      </section>

      {/* Below the first screen: hydrated in its own piece (see app/[lang]/page.tsx). */}
      <Suspense>
        <ScrollPanel tone="glass" world="lattice" navLabel={t.about.processNav} labelledBy="process-title">
          <div className="wrap py-16 md:py-32">
            <Reveal>
              <Eyebrow index="01" label="Process" />
            </Reveal>
            <Reveal as="h2" id="process-title" variant="lines" className="display-l glow mt-5">
              <Lines lines={[t.about.processTitle]} />
            </Reveal>
            <ol className="mt-10 grid gap-2 md:mt-14 md:grid-cols-3 md:gap-3">
              {t.about.process.map((step, i) => (
                <li key={step.title}>
                  <Fluid depth={0.6 + i * 0.25} className="h-full">
                    <div className="lg flex h-full min-h-[16rem] flex-col justify-between rounded-[var(--radius-stage)] p-6 md:min-h-[22rem] md:p-8">
                      <span className="tag text-accent-bright">0{i + 1}</span>
                      <div>
                        <h3 className="glow text-3xl font-medium md:text-4xl">{step.title}</h3>
                        <p className="mt-3 leading-7 text-muted">{step.text}</p>
                      </div>
                    </div>
                  </Fluid>
                </li>
              ))}
            </ol>
          </div>
        </ScrollPanel>
      </Suspense>

      <Suspense>
        <Stats withIntro={false} world="earth" navLabel={t.about.statsNav} />
      </Suspense>
    </>
  );
}
