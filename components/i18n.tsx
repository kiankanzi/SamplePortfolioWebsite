"use client";

import { createContext, useContext, type ReactNode } from "react";
import { getContent, localePath, type Content, type Locale } from "@/lib/content";

/* Gives client components the current language's copy and a locale-aware link helper. */
const I18nContext = createContext<Content>(getContent("fa"));

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <I18nContext.Provider value={getContent(locale)}>{children}</I18nContext.Provider>;
}

export function useT(): Content {
  return useContext(I18nContext);
}

/** Returns a function that prefixes a path for the current language. */
export function useHref() {
  const t = useT();
  return (path: string) => localePath(t.locale, path);
}
