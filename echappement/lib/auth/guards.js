import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { HttpError, assertSameOrigin } from "@/lib/http";

// Pages: send visitors to sign in, then back to where they were.
export async function requireUser(next = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

// Admin pages: staff and admins only. Customers are sent to the admin sign-in page, which
// explains they need a staff account.
export async function requireAdmin(permission = "admin:access", next = "/admin") {
  const user = await getCurrentUser();
  if (!user) redirect(`/admin/login?next=${encodeURIComponent(next)}`);
  if (!can(user, "admin:access")) redirect("/admin/login?denied=1");
  if (!can(user, permission)) redirect("/admin?denied=1");
  return user;
}

// Server actions and route handlers: throw instead of redirecting.
export async function authorize(permission) {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Please sign in.");
  if (permission && !can(user, permission)) throw new HttpError(403, "Your role does not allow this action.");
  return user;
}

// Route handlers that change data with cookie auth.
export async function authorizeMutation(request, permission) {
  assertSameOrigin(request);
  return authorize(permission);
}
