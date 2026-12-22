import Link from "next/link";
import { ReadingPage } from "@/components/layout/reading-page";

export const metadata = {
  title: "Terms of use",
  description: "The terms for using the Échappement demonstration boutique.",
};

const SECTIONS = [
  {
    id: "what",
    title: "What this site is",
    body: (
      <>
        <p>Échappement is a demonstration of an online watch boutique. It is not a shop. Prices, stock and delivery times are invented to show how the service would work.</p>
        <p>Placing an order here creates a record in the demonstration, and nothing more. It is not an offer or a contract of sale. No payment is taken and no goods are delivered.</p>
      </>
    ),
  },
  {
    id: "brands",
    title: "Brands and pictures",
    body: (
      <>
        <p>Brand and model names belong to their owners. They are used only to identify the watches described, and do not suggest any connection with, or approval by, those companies.</p>
        <p>The pictures and 3D models are our own drawings, made from published dimensions and features. They are interpretations and may differ from the real watch. For exact specifications, ask the maison.</p>
      </>
    ),
  },
  {
    id: "designs",
    title: "Watches you design",
    body: <p>A design made with the drawing board is yours to keep and share. It is a picture, not a product: we do not make watches to order, and a design can resemble watches that already exist.</p>,
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <>
        <p>Give a real email address if you want a reply, keep your password to yourself, and tell us if you think somebody else is using your account.</p>
        <p>Please don’t try to break the site, overload it, copy it automatically or reach other people’s accounts. We may close an account that does.</p>
      </>
    ),
  },
  {
    id: "advice",
    title: "Articles and advice",
    body: (
      <p>
        The journal, the <Link href="/care" className="link link-static text-ivory">care guide</Link> and the working demonstrations are general information. For your own watch, follow the manual or ask a watchmaker.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Availability and changes",
    body: <p>The site may change, pause or lose data at any time, as demonstrations do. If these terms change, the date on this page changes with them.</p>,
  },
];

export default function TermsPage() {
  return (
    <ReadingPage
      intro={{
        eyebrow: "The small print",
        title: "Terms of use",
        lede: "Short, because there is not much to agree to: nothing here is for sale.",
        crumbs: [{ label: "Home", href: "/" }, { label: "Terms" }],
      }}
      updated="22 December 2026"
      sections={SECTIONS}
    />
  );
}
