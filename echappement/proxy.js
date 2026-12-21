import { NextResponse } from "next/server";

/*
  An optimistic first check: visitors with no session cookie are sent to sign in before the
  page renders. It is not the security boundary. Every protected page and route handler
  verifies the session and role on the server (lib/auth/guards.js).
*/
const SESSION_COOKIE = "ech_session";

export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  if (request.cookies.has(SESSION_COOKIE)) return NextResponse.next();
  const next = encodeURIComponent(pathname + search);
  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin/login") return NextResponse.next();
    return NextResponse.redirect(new URL(`/admin/login?next=${next}`, request.url));
  }
  return NextResponse.redirect(new URL(`/login?next=${next}`, request.url));
}

export const config = {
  matcher: ["/admin/:path*", "/account/:path*", "/checkout/:path*"],
};
