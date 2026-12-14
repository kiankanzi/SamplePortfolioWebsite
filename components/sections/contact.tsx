import { ContactForm } from "@/components/contact-form";
import { Reveal } from "@/components/reveal";
import { site } from "@/lib/content";

export function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const Heading = headingLevel;
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-surface">
      <div className="wrap grid gap-8 py-14 md:py-24 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-5">
          <p className="tag flex items-center justify-end gap-2 text-muted" dir="ltr">
            <span className="text-accent">04</span>
            <span className="h-px w-6 bg-line" />
            <span>Work with us</span>
          </p>
          <Heading
            id="contact-title"
            className="mt-4 text-3xl leading-[1.3] font-extrabold tracking-tight md:text-[2.75rem]"
          >
            بیایید با هم بسازیم
          </Heading>
          <p className="mt-4 text-lg leading-8 text-muted">
            ظرف یک روز کاری پاسخ می‌دهیم. یا مستقیم بنویسید به{" "}
            <a
              href={`mailto:${site.email}`}
              dir="ltr"
              className="font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:decoration-accent"
            >
              {site.email}
            </a>
          </p>
        </Reveal>

        <Reveal delay={1} className="lg:col-span-7">
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
