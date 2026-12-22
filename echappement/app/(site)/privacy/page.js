import Link from "next/link";
import { ReadingPage, Rows } from "@/components/layout/reading-page";
import { getSettings } from "@/services/settings";

export const metadata = {
  title: "Privacy",
  description: "What Échappement stores about you, why, for how long, and how to have it removed.",
};

/*
  Keep this page true to the code. It describes: lib/auth/session.js (ech_session, 30 days),
  services/shop.js (ech_visitor, 180 days), lib/rate-limit.js (hashed addresses), and the User,
  Order, ContactMessage and NewsletterSubscriber tables in prisma/schema.prisma.
*/
export default async function PrivacyPage() {
  const s = await getSettings();
  const sections = [
    {
      id: "short",
      title: "In short",
      body: (
        <ul>
          <li>We store what you type into a form, and what the shop needs to remember your bag and your sign-in.</li>
          <li>There are no analytics, no advertising and no tracking by other companies.</li>
          <li>This is a demonstration boutique. Please don’t enter details you would not want in one.</li>
        </ul>
      ),
    },
    {
      id: "store",
      title: "What we store",
      body: (
        <Rows
          rows={[
            ["Your account", "Name, email, a telephone number if you give one, and the time you last signed in. Your password is kept only as a scrypt hash, which nobody can read back."],
            ["Your sessions", "For each device you sign in on, the browser’s own description of itself, so a session can be recognised and ended."],
            ["Your orders", "The watches, the delivery address, telephone number and any note to your advisor."],
            ["Messages", "Name, email and the text you send through the contact form or the design tool."],
            ["The letter", "Your email address, if you subscribe."],
            ["Protection from abuse", "Forms count recent attempts per internet address. The address is stored only as a one-way hash and cleared after about a day."],
          ]}
        />
      ),
    },
    {
      id: "cookies",
      title: "Cookies and browser storage",
      body: (
        <>
          <p>Two cookies, both needed for the shop to work. Scripts cannot read them.</p>
          <Rows
            rows={[
              ["ech_session", "Keeps you signed in. Lasts 30 days, or until you sign out."],
              ["ech_visitor", "Remembers a bag and wishlist before you sign in. Set when you first save something; lasts 180 days."],
            ]}
          />
          <p className="mt-6">Your comparison list and saved designs stay in your own browser. We never see them unless you send a design to an advisor.</p>
        </>
      ),
    },
    {
      id: "who",
      title: "Who can see it",
      body: (
        <>
          <p>The people who run the boutique, through an administration area that needs its own account. We don’t sell your details or pass them on.</p>
          <p>The website and its database run on servers of hosting companies, which process the data for us and keep short technical logs of requests.</p>
        </>
      ),
    },
    {
      id: "rights",
      title: "Seeing, correcting and deleting",
      body: (
        <>
          <p>
            You can change your name, telephone number and password in <Link href="/account" className="link link-static text-ivory">your account</Link>. For a copy of everything we hold, a correction, or to have it deleted, write to{" "}
            <a href={`mailto:${s.contactEmail}`} className="link link-static text-ivory">
              {s.contactEmail}
            </a>{" "}
            or use the <Link href="/contact?subject=My%20personal%20data" className="link link-static text-ivory">contact form</Link>.
          </p>
          <p>Accounts and orders are kept until you ask us to remove them. Messages are kept for as long as the conversation needs them.</p>
        </>
      ),
    },
  ];
  return (
    <ReadingPage
      intro={{
        eyebrow: "The small print",
        title: "Privacy",
        lede: "What we keep, why we keep it, and how to have it removed. Written to be read.",
        crumbs: [{ label: "Home", href: "/" }, { label: "Privacy" }],
      }}
      updated="22 December 2026"
      sections={sections}
    />
  );
}
