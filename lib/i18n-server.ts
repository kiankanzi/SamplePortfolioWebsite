import { lang } from "next/root-params";
import { getContent, localePath, type Content } from "@/lib/content";

/* For Server Components: the copy for the language in the URL (app/[lang]). */
export async function getT(): Promise<Content> {
  return getContent(await lang());
}

export async function getHref(): Promise<(path: string) => string> {
  const t = await getT();
  return (path: string) => localePath(t.locale, path);
}
