import Link from "next/link";
import { ReadingPage } from "@/components/layout/reading-page";

export const metadata = {
  title: "Questions",
  description: "Answers about this boutique, its watches, ordering, the 3D models and your account.",
};

const A = ({ href, children }) => (
  <Link href={href} className="link link-static text-ivory">
    {children}
  </Link>
);

const GROUPS = [
  {
    id: "boutique",
    title: "The boutique",
    items: [
      ["Is this a real shop?", <>No. Échappement is a demonstration. The maisons and models exist, but the prices and stock are illustrative, nothing is charged and nothing is sent. <A href="/about">More about the house</A>.</>],
      ["Are you connected to the brands?", "No. Échappement has no affiliation with any maison shown. Names are used only to identify the watches."],
      ["Why are there no photographs?", "Every picture is drawn by our own 3D model from a watch’s published dimensions and features. They are interpretations, close in proportion and character, and they carry no brand marks."],
    ],
  },
  {
    id: "choosing",
    title: "Choosing a watch",
    items: [
      ["How do I know if a size will suit me?", <>Look at the diameter and the thickness together. As a rule, 36 to 40 mm suits most wrists and anything above 42 mm wears large. <A href="/compare">Compare up to three watches</A> side by side, or ask an advisor.</>],
      ["Automatic or hand-wound?", <>An automatic winds itself while you wear it. A hand-wound watch is usually thinner and asks for a few turns of the crown each day. <A href="/journal/the-case-for-hand-wound-movements">We wrote about the second kind</A>.</>],
      ["What do the complications do?", <>Try them. The <A href="/complications">complications page</A> has five working instruments you can operate.</>],
      ["Can you build the watch I design?", <>No. The <A href="/design">design tool</A> is a way to show us your taste. It suggests the closest references in the boutique, and an advisor can take it from there.</>],
    ],
  },
  {
    id: "orders",
    title: "Orders",
    items: [
      ["Do I need an account to order?", <>You can fill your bag without one, and sign in or register when you check out. What you chose stays with you. <A href="/register">Create an account</A>.</>],
      ["How do I pay?", "You don’t pay on the website. In the intended service, an advisor contacts you to arrange a bank transfer or a visit to the salon."],
      ["Can I cancel?", <>Yes, from your account, for as long as the order is awaiting payment. See <A href="/shipping#cancel">changing your mind</A>.</>],
    ],
  },
  {
    id: "site",
    title: "Using the site",
    items: [
      ["The 3D watch does not appear.", "It needs WebGL, which some browsers switch off to save power or for privacy. Try another browser or turn on graphics acceleration. Everything else on the site works without it."],
      ["Can I turn the motion down?", "Yes. If your device is set to reduce motion, the site follows: pages open still and nothing moves with the scroll."],
      ["Where are my designs kept?", "In the browser you made them in. To move one to another device, use Share link."],
    ],
  },
];

export default function FaqPage() {
  return (
    <ReadingPage
      intro={{
        eyebrow: "Client services",
        title: "Questions, answered",
        lede: "If yours is not here, an advisor will be glad to have it.",
        crumbs: [{ label: "Home", href: "/" }, { label: "Questions" }],
      }}
      sections={GROUPS.map((g) => ({
        id: g.id,
        title: g.title,
        body: (
          <div className="border-b border-line">
            {g.items.map(([q, a]) => (
              <details key={q} className="faq group border-t border-line">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg text-ivory transition-colors hover:text-gold-soft [&::-webkit-details-marker]:hidden">
                  {q}
                  <span aria-hidden className="relative block size-3 shrink-0">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-gold" />
                    <span className="absolute inset-y-0 left-1/2 w-px bg-gold transition-transform duration-300 ease-[var(--ease-lux)] group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="pb-7 pr-8">{a}</p>
              </details>
            ))}
          </div>
        ),
      }))}
    >
      <p className="mt-16">
        <Link href="/contact" className="btn btn-primary">
          Ask an advisor
        </Link>
      </p>
    </ReadingPage>
  );
}
