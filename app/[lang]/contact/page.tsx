import type { Metadata } from "next";
import { Contact } from "@/components/sections/contact";
import { getT, alternatesFor, pageTitle } from "@/lib/i18n-server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: await pageTitle(t.meta.contact.title), description: t.meta.contact.description, alternates: await alternatesFor("/contact") };
}

export default function ContactPage() {
  return <Contact headingLevel="h1" />;
}
