import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "درباره ما",
  description: "دربارهٔ استودیو طراحی و توسعهٔ وب پیوند.",
};

export default function AboutPage() {
  return (
    <section className="wrap py-20 md:py-28">
      <p className="tag text-muted" dir="ltr">
        <span className="text-accent">00</span> / About
      </p>
      <h1 className="mt-5 max-w-3xl text-4xl leading-[1.3] font-black tracking-tight md:text-6xl md:leading-[1.2]">
        درباره ما
      </h1>
      <p className="mt-6 max-w-2xl text-lg leading-9 text-muted">
        پیوند تیمی از طراحان و برنامه‌نویسان است که از ۱۳۹۳ برای برندها
        وب‌سایت می‌سازد. این صفحه در مرحلهٔ بعد با داستان تیم، روش کار و
        معرفی اعضا کامل می‌شود.
      </p>
      <Link
        href="/#contact"
        className="mt-10 inline-flex h-13 items-center gap-3 rounded-full bg-accent px-7 font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-accent-strong active:scale-[0.97]"
      >
        پروژه‌تان را شروع کنید
        <span aria-hidden="true">←</span>
      </Link>
    </section>
  );
}
