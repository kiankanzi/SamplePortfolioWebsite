import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { Lines, Reveal } from "@/components/reveal";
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
      <section className="wrap pt-28 md:pt-40">
        <div className="enter" style={order(3)}>
          <Eyebrow index="00" label="About" />
        </div>
        <h1 className="display-xl enter-lines mt-6" style={order(4)}>
          <Lines lines={["طراحی، حرکت", "و کد در یک تیم"]} />
        </h1>
        <div className="mt-10 grid md:mt-14 md:grid-cols-12">
          <div className="enter md:col-span-5 md:col-start-8" style={order(6)}>
            <p className="statement text-muted">
              پیوند تیمی کوچک از طراحان و برنامه‌نویسان است که از 1393 برای برندها وب‌سایت می‌سازد. هر پروژه را از
              ایده تا انتشار، خودمان جلو می‌بریم.
            </p>
            <PillLink href="/#contact" tone="dark" className="mt-6">
              شروع پروژه
            </PillLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="process-title" className="wrap pt-20 md:pt-36">
        <Reveal>
          <Eyebrow index="01" label="Process" />
        </Reveal>
        <Reveal as="h2" id="process-title" variant="lines" className="display-l mt-5">
          <Lines lines={["روش کار ما"]} />
        </Reveal>
        <ol className="mt-10 grid gap-2 md:mt-14 md:grid-cols-3">
          {process.map((step, i) => (
            <li key={step.title}>
              <Reveal variant="tilt" delay={i} className="flex h-full min-h-[16rem] flex-col justify-between rounded-[var(--radius-stage)] bg-paper p-6 md:min-h-[22rem] md:p-8">
                <span className="tag text-accent">0{i + 1}</span>
                <div>
                  <h3 className="text-3xl font-medium md:text-4xl">{step.title}</h3>
                  <p className="mt-3 leading-7 text-muted">{step.text}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      <Stats withIntro={false} />
    </>
  );
}
