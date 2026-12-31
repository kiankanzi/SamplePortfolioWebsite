import { AskAssistant } from "@/components/ask-assistant";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow } from "@/components/ui";
import { getHomeContent } from "@/lib/home-content";
import { getT } from "@/lib/i18n-server";

/*
  05 Questions: what clients ask before a project starts. Each one is a native <details>,
  so opening it needs no script. They open independently: closing the others would move the
  question the visitor has just pressed.
*/
export async function Questions() {
  const t = await getT();
  const c = getHomeContent(t.locale).questions;
  return (
    <ScrollPanel tone="glass" world="stars" navLabel={c.nav} id="questions" labelledBy="questions-title" className="mt-4 md:mt-6">
      <div className="wrap grid gap-10 py-16 md:py-32 lg:grid-cols-[4fr_7fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal>
            <Eyebrow index="05" label="Questions" />
          </Reveal>
          <Reveal as="h2" id="questions-title" variant="lines" className="display-l glow mt-5 text-balance">
            <Lines lines={[c.title]} />
          </Reveal>
          <div className="mt-8 flex items-center gap-3.5">
            <span aria-hidden="true" className="orb-still w-12 flex-none" />
            <div>
              <p className="text-sm text-muted">{c.still}</p>
              <AskAssistant className="-mb-2 py-2 font-medium underline decoration-over/25 underline-offset-[6px] transition-[text-decoration-color] duration-300 hover:decoration-accent-bright">
                {c.ask}
              </AskAssistant>
            </div>
          </div>
        </div>

        <div className="border-t border-line">
          {c.items.map(({ q, a }, i) => (
            <details key={q} open={i === 0} className="faq border-b border-line">
              <summary>
                <h3>{q}</h3>
                <span aria-hidden="true" className="faq-plus" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </ScrollPanel>
  );
}
