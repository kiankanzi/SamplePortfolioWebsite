import Link from "next/link";
import type { CSSProperties } from "react";
import { CircuitField } from "@/components/circuit-field";
import { HeroGlobe } from "@/components/hero-globe";

const order = (i: number) => ({ "--i": i }) as CSSProperties;

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-[4.5rem] overflow-hidden pt-[4.5rem]"
    >
      {/* Code layer: strong behind the globe, fading out under the text. */}
      <CircuitField className="-z-10 [mask-image:radial-gradient(130%_60%_at_50%_100%,#000_30%,transparent_80%)] md:[mask-image:linear-gradient(to_right,#000_0%,#000_38%,transparent_72%)]" />

      <div className="wrap grid items-center gap-6 pt-10 pb-6 md:min-h-[40rem] md:grid-cols-12 md:gap-10 md:py-16 lg:min-h-[calc(100svh-4.5rem)]">
        <div className="md:col-span-6">
          <h1
            id="hero-title"
            className="enter text-[2.5rem] leading-[1.25] font-black tracking-tight sm:text-5xl md:text-[3.5rem] lg:text-[4.25rem] lg:leading-[1.2]"
            style={order(3)}
          >
            <span className="block">برند شما را</span>
            <span className="block">
              <span className="text-accent">به دنیا وصل</span> می‌کنیم
            </span>
          </h1>

          <p className="enter mt-5 text-lg leading-8 text-muted md:text-xl" style={order(4)}>
            طراحی و ساخت وب‌سایت، از ایده تا انتشار.
          </p>

          <div className="enter mt-8 flex flex-wrap items-center gap-3" style={order(5)}>
            <Link
              href="#contact"
              className="group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-accent px-6 font-medium text-paper shadow-[0_10px_30px_-14px_rgba(7,64,152,0.8)] transition-[background-color,transform] duration-200 hover:bg-accent-strong active:scale-[0.97] md:h-13 md:px-7"
            >
              شروع پروژه
              <span aria-hidden="true" className="transition-transform duration-300 ease-out-soft group-hover:-translate-x-1">
                ←
              </span>
            </Link>
            <Link
              href="#projects"
              className="inline-flex h-12 items-center justify-center rounded-full border border-line bg-paper/80 px-6 font-medium backdrop-blur transition-[border-color,transform] duration-200 hover:border-ink active:scale-[0.97] md:h-13 md:px-7"
            >
              نمونه کارها
            </Link>
          </div>
        </div>

        <div className="md:col-span-6">
          <div data-field-anchor className="enter-globe mx-auto w-full max-w-[19rem] sm:max-w-[26rem] md:max-w-[36rem]">
            <HeroGlobe />
          </div>
        </div>
      </div>
    </section>
  );
}
