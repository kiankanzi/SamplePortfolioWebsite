import type { Metadata } from "next";
import { ProjectCard } from "@/components/project-card";
import { projects } from "@/lib/content";

export const metadata: Metadata = {
  title: "نمونه کارها",
  description: "پروژه‌های طراحی و توسعهٔ وب‌سایت استودیو پیوند.",
};

export default function ProjectsPage() {
  return (
    <section className="wrap py-20 md:py-28">
      <p className="tag text-muted" dir="ltr">
        <span className="text-accent">03</span> / Selected work
      </p>
      <h1 className="mt-5 max-w-3xl text-4xl leading-[1.3] font-black tracking-tight md:text-6xl md:leading-[1.2]">
        نمونه کارها
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
        این صفحه در نسخهٔ بعدی کامل می‌شود: هر پروژه صفحهٔ جداگانه با
        روند کار، تصاویر و نتیجه خواهد داشت.
      </p>
      <ul className="mt-16 grid gap-x-8 gap-y-16 md:grid-cols-2">
        {projects.map((p, i) => (
          <li key={p.slug} id={p.slug} className="scroll-mt-28">
            <ProjectCard project={p} index={i} />
          </li>
        ))}
      </ul>
    </section>
  );
}
