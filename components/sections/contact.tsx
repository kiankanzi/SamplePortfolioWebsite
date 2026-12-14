import type { CSSProperties } from "react";
import { ContactForm } from "@/components/contact-form";
import { Lines, Reveal } from "@/components/reveal";
import { Eyebrow } from "@/components/ui";
import { site } from "@/lib/content";

export function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const isPage = headingLevel === "h1";
  const Heading = headingLevel;
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className={`wrap grid gap-8 pb-14 md:pb-32 lg:grid-cols-12 lg:gap-[2vw] ${isPage ? "pt-28 md:pt-40" : "pt-14 md:pt-36"}`}
    >
      <div className="lg:col-span-6">
        {isPage ? (
          <>
            <div className="enter" style={{ "--i": 3 } as CSSProperties}>
              <Eyebrow index="05" label="Work with us" />
            </div>
            <Heading id="contact-title" className="display-xl enter-lines mt-6" style={{ "--i": 4 } as CSSProperties}>
              <Lines lines={["بیایید", "با هم بسازیم"]} />
            </Heading>
          </>
        ) : (
          <>
            <Reveal>
              <Eyebrow index="05" label="Work with us" />
            </Reveal>
            <Reveal as={Heading} id="contact-title" variant="lines" className="display-xl mt-6">
              <Lines lines={["بیایید", "با هم بسازیم"]} />
            </Reveal>
          </>
        )}
        <Reveal delay={1} className="mt-8 max-w-md">
          <p className="statement text-muted">
            ظرف یک روز کاری پاسخ می‌دهیم. یا مستقیم بنویسید به{" "}
            <a href={`mailto:${site.email}`} dir="ltr" className="text-ink underline decoration-line underline-offset-4 hover:decoration-accent">
              {site.email}
            </a>
          </p>
        </Reveal>
      </div>

      <Reveal variant="tilt" delay={1} className="lg:col-span-6 lg:self-end">
        <ContactForm />
      </Reveal>
    </section>
  );
}
