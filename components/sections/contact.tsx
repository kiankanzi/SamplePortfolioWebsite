import type { CSSProperties } from "react";
import { ContactForm } from "@/components/contact-form";
import { Fluid } from "@/components/fluid";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow } from "@/components/ui";
import { site } from "@/lib/content";

/* Work with us: the particles gather into the logo's two connected nodes behind the form. */
export function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const isPage = headingLevel === "h1";
  const Heading = headingLevel;
  return (
    <ScrollPanel
      tone="glass"
      world="mark"
      navLabel="تماس"
      id="contact"
      labelledBy="contact-title"
      className={isPage ? "mt-[4.5rem] md:mt-20" : "my-4 md:my-6"}
    >
      <div className={`wrap grid gap-8 lg:grid-cols-12 lg:gap-[2vw] ${isPage ? "pt-14 pb-16 md:pt-24 md:pb-32" : "py-16 md:py-32"}`}>
        <div className="lg:col-span-6">
          {isPage ? (
            <>
              <div className="enter" style={{ "--i": 3 } as CSSProperties}>
                <Eyebrow index="05" label="Work with us" />
              </div>
              <Heading id="contact-title" className="display-xl glow enter-lines mt-6" style={{ "--i": 4 } as CSSProperties}>
                <Lines lines={["بیایید", "با هم بسازیم"]} />
              </Heading>
            </>
          ) : (
            <>
              <Reveal>
                <Eyebrow index="05" label="Work with us" />
              </Reveal>
              <Reveal as={Heading} id="contact-title" variant="lines" className="display-xl glow mt-6">
                <Lines lines={["بیایید", "با هم بسازیم"]} />
              </Reveal>
            </>
          )}
          <Reveal delay={1} className="mt-8 max-w-md">
            <p className="statement text-muted">
              ظرف یک روز کاری پاسخ می‌دهیم. یا مستقیم بنویسید به{" "}
              <a href={`mailto:${site.email}`} dir="ltr" className="text-ink underline decoration-white/25 underline-offset-4 hover:decoration-accent-bright">
                {site.email}
              </a>
            </p>
          </Reveal>
        </div>

        <Fluid depth={0.5} className="lg:col-span-6 lg:self-end">
          <ContactForm />
        </Fluid>
      </div>
    </ScrollPanel>
  );
}
