import { chip } from "@/components/chip";
import { PlanLink } from "@/components/plan-link";
import { Lines, Reveal } from "@/components/reveal";
import { ScrollPanel } from "@/components/scroll-panel";
import { Eyebrow } from "@/components/ui";
import { getT } from "@/lib/i18n-server";

/*
  The extras offered with each type of site, in the order of the project types in the
  contact form. Every type has four, so the rows are equally tall and switching between
  them does not move the page.
*/
const plans = [
  { key: "company", extras: ["lang", "booking", "blog", "view3d"] },
  { key: "shop", extras: ["pay", "search", "lang", "view3d"] },
  { key: "landing", extras: ["booking", "pay", "lang", "view3d"] },
  { key: "app", extras: ["search", "pay", "booking", "lang"] },
] as const;

/*
  Project planner. The accordion is the browser's own <details>, and the preview is drawn
  and switched by CSS alone (see "Project planner" in globals.css): it follows the open
  row and the ticked extras, so the only script here is the link to the contact form.
*/
export async function Planner() {
  const t = await getT();
  const { extras } = t.plan;
  return (
    <ScrollPanel tone="glass" world="rings" dim={0.55} navLabel={t.plan.nav} id="plan" labelledBy="plan-title" className="mt-4 md:mt-6">
      <div className="planner wrap py-16 md:py-32">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Reveal>
              <Eyebrow index="04" label="Planner" />
            </Reveal>
            <Reveal as="h2" id="plan-title" variant="lines" className="display-xl glow mt-5">
              <Lines lines={[t.plan.title]} />
            </Reveal>
          </div>
          <Reveal delay={1} className="max-w-xs text-sm leading-7 text-muted">
            {t.plan.note}
          </Reveal>
        </div>

        <div className="mt-10 grid gap-4 md:mt-14 lg:grid-cols-12 lg:gap-[2vw]">
          <div className="pv lg:order-last lg:col-span-7" aria-hidden="true">
            <div className="pv-bar">
              <i />
              <i />
              <i />
            </div>
            <div className="pv-page">
              <div className="pv-nav">
                <b />
                <i />
                <i />
                <span className="pv-x pv-search">{extras.search}</span>
                <span className="pv-x pv-lang">فا / EN</span>
              </div>
              <div className="pv-hero">
                <div className="pv-copy">
                  <b />
                  <b />
                  <i />
                  <u />
                </div>
                <div className="pv-media">
                  <svg viewBox="0 0 100 100" className="pv-x pv-view3d">
                    <path d="M50 14 82 32v36L50 86 18 68V32zM18 32l32 18 32-18M50 50v36" />
                  </svg>
                </div>
              </div>
              <div className="pv-cards">
                <i />
                <i />
                <i />
                <i />
              </div>
              <div className="pv-x pv-booking">{extras.booking}</div>
              <div className="pv-x pv-strip pv-blog">{extras.blog}</div>
              <div className="pv-x pv-strip pv-pay">
                {extras.pay}
                <u />
              </div>
            </div>
          </div>

          <div className="lg lg-strong flex flex-col rounded-[var(--radius-stage)] p-5 md:p-7 lg:col-span-5">
            {plans.map((plan, i) => (
              <details key={plan.key} name={`plan-${t.locale}`} data-plan={plan.key} data-type={t.form.types[i]} open={i === 0} className="plan-row">
                <summary>
                  <h3>{t.form.types[i]}</h3>
                </summary>
                <div className="plan-body">
                  <p className="min-h-14 leading-7 text-muted">{t.plan.types[i]}</p>
                  <fieldset className="mt-4">
                    <legend className="text-sm font-medium">{t.plan.extrasLabel}</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {plan.extras.map((key) => (
                        <label key={key} className="cursor-pointer">
                          <input type="checkbox" value={extras[key]} data-extra={key} className="peer sr-only" />
                          <span className={chip}>{extras[key]}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                </div>
              </details>
            ))}
            <div className="mt-auto pt-6">
              <PlanLink />
            </div>
          </div>
        </div>
      </div>
    </ScrollPanel>
  );
}
