import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { io } from "next/cache";
import { createHmac, randomBytes } from "node:crypto";
import { db } from "@/lib/db";

/*
  Database sessions. The browser holds a random 256-bit token in an HttpOnly cookie; the
  database stores only an HMAC of it, so a leaked sessions table can't be replayed.
  Signing out (or suspending a user) deletes the rows and takes effect immediately.
*/
export const SESSION_COOKIE = "ech_session";
const SESSION_DAYS = 30;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET must be set to at least 32 characters.");
  return s;
}

export function hashToken(token) {
  return createHmac("sha256", secret()).update(token).digest("hex");
}

export function cookieSecure() {
  if (process.env.COOKIE_SECURE === "false") return false;
  return process.env.NODE_ENV === "production";
}

export async function createSession(userId, userAgent) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await db.session.create({
    data: { tokenHash: hashToken(token), userId, expiresAt, userAgent: userAgent?.slice(0, 300) ?? null },
  });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  return token;
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  jar.delete(SESSION_COOKIE);
}

export async function destroyAllSessions(userId) {
  await db.session.deleteMany({ where: { userId } });
}

const PUBLIC_USER = { id: true, email: true, name: true, phone: true, role: true, status: true, createdAt: true };

// The signed-in user for this request, or null. Deduplicated per request by React's cache().
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  const session = await db.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { id: true, expiresAt: true, lastSeenAt: true, user: { select: PUBLIC_USER } },
  });
  // Request-time clock: never part of a prerendered shell.
  await io();
  if (!session || session.expiresAt < new Date() || session.user.status !== "ACTIVE") return null;
  // Touch at most once an hour so busy pages don't write on every request.
  if (Date.now() - session.lastSeenAt.getTime() > 36e5) {
    db.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date() } }).catch(() => {});
  }
  return session.user;
});
