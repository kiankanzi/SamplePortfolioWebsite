import Link from "next/link";
import { CircuitField } from "@/components/circuit-field";
import { HeroGlobe } from "@/components/hero-globe";

const stack = ["Next.js", "React", "Node.js", "Figma"];

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative isolate -mt-[4.5rem] overflow-hidden pt-[4.5rem]"
    >
      {/* Code layer: strong behind the globe, fading out under the text. */}
      <CircuitField className="-z-10 [mask-image:radial-gradient(130%_60%_at_50%_100%,#000_30%,transparent_80%)] md:[mask-image:linear-gradient(to_right,#000_0%,#000_38%,transparent_72%)]" />

      <div className="wrap grid min-h-[calc(100svh-4.5rem)] items-center gap-10 py-12 md:min-h-[44rem] md:grid-cols-12 md:py-16 lg:min-h-[calc(100svh-4.5rem)]">
        <div className="md:col-span-6 lg:col-span-6">
          <p className="enter inline-flex items-center gap-2 rounded-full border border-line bg-paper/80 py-1.5 ps-2 pe-4 text-sm text-muted backdrop-blur" style={{ "--i": 0 } as React.CSSProperties}>
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-accent" />
            </span>
            پذیرش پروژهٔ جدید برای بهار ۱۴۰۶
          </p>

          <h1
            id="hero-title"
            className="enter mt-7 text-[2.3rem] leading-[1.3] font-black tracking-tight text-balance sm:text-5xl md:text-[3.4rem] lg:text-[4.1rem] lg:leading-[1.2]"
            style={{ "--i": 1 } as React.CSSProperties}
          >
            <span className="block">وب‌سایت‌هایی که</span>
            <span className="block">کسب‌وکار شما را</span>
            <span className="block">
              <span className="text-accent">به دنیا وصل</span> می‌کنند
            </span>
          </h1>

          <p
            className="enter mt-6 max-w-xl text-lg leading-8 text-muted text-pretty md:text-xl md:leading-9"
            style={{ "--i": 2 } as React.CSSProperties}
          >
            پیوند استودیوی طراحی و توسعهٔ وب است. از استراتژی و طراحی تا
            کدنویسی و انتشار، سایتی می‌سازیم که سریع باز می‌شود، روی هر
            صفحه‌ای درست دیده می‌شود و مشتری می‌آورد.
          </p>

          <div
            className="enter mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
            style={{ "--i": 3 } as React.CSSProperties}
          >
            <Link
              href="#contact"
              className="group inline-flex h-13 items-center justify-center gap-3 rounded-full bg-accent px-7 text-base font-medium text-paper shadow-[0_10px_30px_-12px_rgba(107,59,245,0.7)] transition-[background-color,transform] duration-200 hover:bg-accent-strong active:scale-[0.97]"
            >
              پروژه‌تان را شروع کنید
              <span aria-hidden="true" className="transition-transform duration-300 ease-out-soft group-hover:-translate-x-1">
                ←
              </span>
            </Link>
            <Link
              href="#projects"
              className="inline-flex h-13 items-center justify-center rounded-full border border-line bg-paper/80 px-7 text-base font-medium backdrop-blur transition-[border-color,transform] duration-200 hover:border-ink active:scale-[0.97]"
            >
              دیدن نمونه کارها
            </Link>
          </div>

          <dl
            className="enter mt-12 hidden flex-wrap items-center sm:flex gap-x-4 gap-y-2"
            style={{ "--i": 4 } as React.CSSProperties}
          >
            <dt className="tag text-faint">Stack</dt>
            {stack.map((item) => (
              <dd key={item} className="tag rounded-md border border-line bg-paper/80 px-2 py-1 text-muted normal-case">
                {item}
              </dd>
            ))}
          </dl>
        </div>

        <div className="relative md:col-span-6 lg:col-span-6">
          <div data-field-anchor className="enter relative mx-auto w-full max-w-[36rem]" style={{ "--i": 2 } as React.CSSProperties}>
            <HeroGlobe />
          </div>
        </div>
      </div>
    </section>
  );
}
