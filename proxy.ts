import { NextResponse, type NextRequest } from "next/server";

/*
  Language routing. Persian (default) keeps the plain URLs (/, /about, …) and is served
  from app/[lang] with lang=fa; English lives under /en. /fa/… addresses redirect to the
  plain ones so each page has a single URL. A Proxy rewrite (rather than a next.config
  rewrite) also carries the router's data requests (?_rsc=…) for the Persian pages.
*/
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/fa" || pathname.startsWith("/fa/")) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(3) || "/";
    return NextResponse.redirect(url, 307);
  }
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = pathname === "/" ? "/fa" : `/fa${pathname}`;
  return NextResponse.rewrite(url);
}

export const config = {
  // Pages only: skip the API, Next.js internals and files with an extension (public assets).
  matcher: ["/((?!api/|_next/|.*\\..*).*)"],
};
