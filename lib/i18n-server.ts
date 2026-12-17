import type { Metadata } from "next";
import { lang } from "next/root-params";
import { getContent, localePath, type Content } from "@/lib/content";

/* For Server Components: the copy for the language in the URL (app/[lang]). */
export async function getT(): Promise<Content> {
  return getContent(await lang());
}

/* Canonical and language links for a page path written without the language prefix. */
export async function alternatesFor(path: string): Promise<Metadata["alternates"]> {
  const t = await getT();
  const fa = localePath("fa", path);
  return {
    canonical: localePath(t.locale, path),
    languages: { fa, en: localePath("en", path), "x-default": fa },
  };
}

/*
  A page title. The layout adds " | <brand>" to every title; a title that already names
  the brand (as the copy in lib/content.ts may) is used as written, so it isn't doubled.
*/
export async function pageTitle(title: string): Promise<Metadata["title"]> {
  const t = await getT();
  return title.includes(t.site.name) ? { absolute: title } : title;
}

export async function getHref(): Promise<(path: string) => string> {
  const t = await getT();
  return (path: string) => localePath(t.locale, path);
}
