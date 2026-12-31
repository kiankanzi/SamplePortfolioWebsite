import type { CSSProperties, ReactNode } from "react";
import { ContactForm } from "@/components/contact-form";
import { CandyCanes } from "@/components/festive-decor";
import { Fluid } from "@/components/fluid";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow } from "@/components/ui";
import { getHomeContent } from "@/lib/home-content";
import { getT } from "@/lib/i18n-server";

const link = "text-ink underline decoration-over/25 underline-offset-4 transition-[text-decoration-color] duration-300 hover:decoration-accent-bright";

function Way({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1.5 font-medium">{children}</dd>
    </div>
  );
}

/*
  Work with us: the form, what happens after it is sent, what helps us answer, and the
  direct ways to reach the studio. The particles gather into the logo behind it.
*/
export async function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  const t = await getT();
  const c = getHomeContent(t.locale).contact;
  const isPage = headingLevel === "h1";
  const Heading = headingLevel;
  // Written the local way (0912…) or with the country code: both dial the same number.
  const call = `tel:+98${t.site.phone.replace(/\D/g, "").replace(/^(98|0)/, "")}`;
  return (
    <ScrollPanel
      tone="glass"
      world="mark"
      navLabel={t.contact.nav}
      id="contact"
      labelledBy="contact-title"
      className={isPage ? "mt-[4.5rem] md:mt-20" : "my-4 md:my-6"}
    >
      <div className={`wrap ${isPage ? "pt-14 pb-16 md:pt-24 md:pb-32" : "py-16 md:py-32"}`}>
        <div className="grid gap-5 lg:grid-cols-[7fr_4fr] lg:items-end lg:gap-20">
          {isPage ? (
            <div>
              <div className="enter" style={{ "--i": 3 } as CSSProperties}>
                <Eyebrow index="06" label="Work with us" />
              </div>
              <Heading id="contact-title" className="display-l glow enter-lines mt-5" style={{ "--i": 4 } as CSSProperties}>
                <Lines lines={t.contact.lines} />
              </Heading>
            </div>
          ) : (
            <div>
              <Reveal>
                <Eyebrow index="06" label="Work with us" />
              </Reveal>
              <Reveal as={Heading} id="contact-title" variant="lines" className="display-l glow mt-5">
                <Lines lines={t.contact.lines} />
              </Reveal>
            </div>
          )}
          <Reveal as="p" delay={1} className="max-w-md leading-7 text-muted lg:pb-3">
            {c.note}
          </Reveal>
        </div>

        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-[7fr_4fr] lg:gap-20">
          <Fluid depth={0.5} className="relative">
            <CandyCanes className="absolute bottom-full z-10 -mb-5 h-16 w-auto [inset-inline-end:1.5rem] md:h-20" />
            <ContactForm />
          </Fluid>

          <div className="grid content-start gap-10 sm:grid-cols-2 lg:grid-cols-1 lg:pt-4">
            <div>
              <h3 className="text-lg font-medium">{c.next.title}</h3>
              <ol className="mt-4 space-y-3 text-muted">
                {c.next.items.map((item, i) => (
                  <li key={item} className="flex gap-4">
                    <span aria-hidden="true" className="w-3 flex-none font-medium text-accent-bright">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="text-lg font-medium">{c.help.title}</h3>
              <ul className="mt-4 space-y-3 text-muted">
                {c.help.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <dl className="mt-12 grid gap-6 border-t border-line pt-7 sm:grid-cols-3 md:mt-16">
          <Way label={c.phone}>
            <a href={call} className={link}>
              <bdi dir="ltr">{t.site.phone}</bdi>
            </a>
          </Way>
          <Way label={c.email}>
            <a href={`mailto:${t.site.email}`} className={link}>
              <bdi>{t.site.email}</bdi>
            </a>
          </Way>
          <Way label={c.address}>{t.site.address}</Way>
        </dl>
      </div>
    </ScrollPanel>
  );
}
