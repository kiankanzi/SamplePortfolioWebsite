import type { CSSProperties } from "react";
import { ContactForm } from "@/components/contact-form";
import { CandyCanes } from "@/components/festive-decor";
import { Fluid } from "@/components/fluid";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow } from "@/components/ui";
import { getT } from "@/lib/i18n-server";

/* Work with us: the particles gather into the logo's two connected nodes behind the form. */
export async function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const t = await getT();
  const isPage = headingLevel === "h1";
  const Heading = headingLevel;
  return (
    <ScrollPanel
      tone="glass"
      world="mark"
      navLabel={t.contact.nav}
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
                <Lines lines={t.contact.lines} />
              </Heading>
            </>
          ) : (
            <>
              <Reveal>
                <Eyebrow index="05" label="Work with us" />
              </Reveal>
              <Reveal as={Heading} id="contact-title" variant="lines" className="display-xl glow mt-6">
                <Lines lines={t.contact.lines} />
              </Reveal>
            </>
          )}
          <Reveal delay={1} className="mt-8 max-w-md">
            <p className="statement text-muted">
              {t.contact.note}{" "}
              <a href={`mailto:${t.site.email}`} className="text-ink underline decoration-over/25 underline-offset-4 hover:decoration-accent-bright">
                <bdi>{t.site.email}</bdi>
              </a>
            </p>
          </Reveal>
        </div>

        <Fluid depth={0.5} className="relative lg:col-span-6 lg:self-end">
          <CandyCanes className="absolute bottom-full z-10 -mb-5 h-16 w-auto [inset-inline-end:1.5rem] md:h-20" />
          <ContactForm />
        </Fluid>
      </div>
    </ScrollPanel>
  );
}
