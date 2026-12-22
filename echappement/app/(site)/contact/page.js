import { Suspense } from "react";
import { getSettings } from "@/services/settings";
import { Words } from "@/components/motion/words";
import { ContactForm } from "@/features/marketing/contact-form";

export const metadata = {
  title: "Contact",
  description: "Write to the Échappement concierge about a watch, an order, or an appointment.",
};

export default async function ContactPage() {
  const s = await getSettings();
  return (
    <div className="shell grid gap-16 pb-28 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)] lg:grid-cols-12">
      <div className="lg:col-span-5">
        <p className="eyebrow text-gold">Concierge</p>
        <h1 className="display display-lg mt-5">
          <Words text="Speak to an advisor" />
        </h1>
        <p className="lede mt-6 max-w-md">About a reference, an order, sizing, or a visit to the salon. Every message is answered by a person.</p>
        <dl className="mt-14 grid gap-8 text-sm">
          <div>
            <dt className="eyebrow text-muted">Salon</dt>
            <dd className="mt-2 whitespace-pre-line text-ivory-dim">{s.address}</dd>
          </div>
          <div>
            <dt className="eyebrow text-muted">Hours</dt>
            <dd className="mt-2 text-ivory-dim">{s.hours}</dd>
          </div>
          <div>
            <dt className="eyebrow text-muted">Email</dt>
            <dd className="mt-2">
              <a href={`mailto:${s.contactEmail}`} className="link-static link text-ivory-dim hover:text-ivory">
                {s.contactEmail}
              </a>
            </dd>
          </div>
          {s.contactPhone && (
            <div>
              <dt className="eyebrow text-muted">Telephone</dt>
              <dd className="mt-2">
                <a href={`tel:${s.contactPhone.replace(/\s+/g, "")}`} className="link-static link num text-ivory-dim hover:text-ivory">
                  {s.contactPhone}
                </a>
              </dd>
            </div>
          )}
        </dl>
      </div>
      <div className="lg:col-span-6 lg:col-start-7 lg:pt-28">
        <Suspense fallback={null}>
          <ContactForm />
        </Suspense>
      </div>
    </div>
  );
}
