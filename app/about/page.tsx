import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Fluid } from "@/components/fluid";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Stats } from "@/components/sections/stats";
import { Eyebrow, PillLink } from "@/components/ui";
import { process } from "@/lib/content";

export const metadata: Metadata = {
  title: "درباره ما",
  description: "دربارهٔ استودیو طراحی و توسعهٔ وب پیوند.",
};

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export default function AboutPage() {
  return (
    <>
      <section data-world="rings" data-label="درباره ما" className="wrap flex min-h-svh flex-col justify-end pt-28 pb-24 md:pt-40 md:pb-28">
        <div className="enter" style={order(3)}>
          <Eyebrow index="00" label="About" />
        </div>
        <h1 className="display-xl glow enter-lines mt-6" style={order(4)}>
          <Lines lines={["طراحی، حرکت", "و کد در یک تیم"]} />
        </h1>
        <div className="mt-10 grid md:mt-14 md:grid-cols-12">
          <div className="enter md:col-span-5 md:col-start-8" style={order(6)}>
            <p className="statement text-muted">
              پیوند تیمی کوچک از طراحان و برنامه‌نویسان است که از 1393 برای برندها وب‌سایت می‌سازد. هر پروژه را از
              ایده تا انتشار، خودمان جلو می‌بریم.
            </p>
            <PillLink href="/#contact" tone="accent" className="mt-6">
              شروع پروژه
            </PillLink>
          </div>
        </div>
      </section>

      <ScrollPanel tone="glass" world="lattice" navLabel="روش کار" labelledBy="process-title">
        <div className="wrap py-16 md:py-32">
          <Reveal>
            <Eyebrow index="01" label="Process" />
          </Reveal>
          <Reveal as="h2" id="process-title" variant="lines" className="display-l glow mt-5">
            <Lines lines={["روش کار ما"]} />
          </Reveal>
          <ol className="mt-10 grid gap-2 md:mt-14 md:grid-cols-3 md:gap-3">
            {process.map((step, i) => (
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

      <Stats withIntro={false} world="earth" navLabel="در یک نگاه" />
    </>
  );
}
