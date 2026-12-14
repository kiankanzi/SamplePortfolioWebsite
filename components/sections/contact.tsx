import { ContactForm } from "@/components/contact-form";
import { SectionHeading } from "@/components/section-heading";
import { site } from "@/lib/content";

const steps = [
  { title: "گفت‌وگوی اولیه", text: "یک تماس کوتاه برای شناخت کسب‌وکار و هدف‌های شما." },
  { title: "پیشنهاد و برآورد", text: "دامنهٔ کار، زمان‌بندی و هزینه را مکتوب می‌فرستیم." },
  { title: "شروع طراحی", text: "با تأیید شما، اولین طرح‌ها ظرف دو هفته آماده است." },
];

export function Contact({ headingLevel = "h2" }: { headingLevel?: "h1" | "h2" }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-surface">
      <div className="wrap grid gap-14 py-24 md:py-32 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          {headingLevel === "h1" ? (
            <div className="max-w-2xl">
              <p className="tag flex items-center justify-end gap-2 text-muted" dir="ltr">
                <span className="text-accent">04</span>
                <span className="h-px w-6 bg-line" />
                <span>Work with us</span>
              </p>
              <h1 id="contact-title" className="mt-5 text-4xl leading-[1.3] font-black tracking-tight md:text-5xl">
                بیایید پروژهٔ بعدی‌تان را با هم بسازیم
              </h1>
            </div>
          ) : (
            <SectionHeading
              id="contact-title"
              index="04"
              label="Work with us"
              title="بیایید پروژهٔ بعدی‌تان را با هم بسازیم"
            />
          )}
          <p className="mt-5 text-lg leading-8 text-muted">
            فرم را پر کنید یا مستقیم ایمیل بزنید. اولین جلسه رایگان است و
            هیچ تعهدی ایجاد نمی‌کند.
          </p>

          <ol className="mt-12 space-y-6">
            {steps.map((s, i) => (
              <li key={s.title} className="flex gap-5">
                <span className="tag mt-1 flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-paper text-accent">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold">{s.title}</h3>
                  <p className="mt-1 leading-7 text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <dl className="mt-12 grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
            <div>
              <dt className="tag text-faint">Email</dt>
              <dd className="mt-2">
                <a href={`mailto:${site.email}`} dir="ltr" className="font-medium underline decoration-line underline-offset-4 transition-colors hover:decoration-accent">
                  {site.email}
                </a>
              </dd>
            </div>
            <div>
              <dt className="tag text-faint">Studio</dt>
              <dd className="mt-2 font-medium">{site.address}</dd>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
