import type { CSSProperties } from "react";
import { CircuitField } from "@/components/circuit-field";
import { HeroGlobe } from "@/components/hero-globe";
import { CrossRow } from "@/components/ui";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

/*
  First screen, after lusion.co: a short statement beside the logo, then the visual
  in an inset rounded stage that fills the rest of the screen, then registration marks.
*/
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative flex min-h-svh flex-col">
      <div className="wrap flex flex-1 flex-col pt-[4.5rem] pb-4 md:pt-20 md:pb-5">
        {/* On wide screens the statement sits in the header row, next to the logo. */}
        <h1
          id="hero-title"
          className="enter py-4 text-lg leading-[1.6] text-ink md:absolute md:top-0 md:flex md:h-20 md:max-w-[24rem] md:items-center md:py-0 md:text-[clamp(0.95rem,1.1vw,1.25rem)] md:leading-[1.45] md:[inset-inline-start:calc(max(5vw,2.5rem)+9rem)] lg:max-w-[28rem]"
          style={order(1)}
        >
          پیوند استودیوی طراحی و ساخت وب‌سایت است؛ برندها را با سایت‌هایی سریع و دقیق به دنیا وصل می‌کنیم.
        </h1>

        <div className="enter-stage relative isolate min-h-[24rem] flex-1 overflow-hidden rounded-[var(--radius-stage)] bg-paper md:mt-1">
          <CircuitField
            statusY={22}
            className="[mask-image:radial-gradient(120%_100%_at_50%_50%,#000_45%,transparent_95%)]"
          />
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
            <div data-field-anchor className="pointer-events-auto flex aspect-square h-[88%] max-h-[44rem] max-w-full items-center justify-center">
              <HeroGlobe />
            </div>
          </div>
        </div>

        <CrossRow className="enter mt-4" label="برای دیدن ادامه اسکرول کنید" />
      </div>
    </section>
  );
}
