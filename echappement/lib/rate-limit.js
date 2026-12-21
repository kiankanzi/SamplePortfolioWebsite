import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { HttpError } from "@/lib/http";

/*
  Fixed-window rate limiting in Postgres: one atomic upsert per check. Works the same on one
  Node process, a cluster, or many serverless instances. Keys are hashed so the table holds
  no raw IPs or emails.
*/
export async function rateLimit(bucket, identifier, { limit, windowSec }) {
  const key = `${bucket}:${createHash("sha256").update(String(identifier)).digest("hex").slice(0, 40)}`;
  const rows = await db.$queryRaw`
    INSERT INTO "RateLimit" ("key", "count", "windowStart") VALUES (${key}, 1, now())
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSec}) THEN 1 ELSE "RateLimit"."count" + 1 END,
      "windowStart" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSec}) THEN now() ELSE "RateLimit"."windowStart" END
    RETURNING "count", "windowStart"`;
  const { count, windowStart } = rows[0];
  if (Math.random() < 0.01) {
    db.$executeRaw`DELETE FROM "RateLimit" WHERE "windowStart" < now() - interval '1 day'`.catch(() => {});
  }
  const retryAfter = Math.max(1, Math.ceil((windowStart.getTime() + windowSec * 1000 - Date.now()) / 1000));
  return { ok: count <= limit, remaining: Math.max(0, limit - count), retryAfter };
}

export async function enforceRateLimit(bucket, identifier, options) {
  const result = await rateLimit(bucket, identifier, options);
  if (!result.ok) {
    const minutes = Math.ceil(result.retryAfter / 60);
    const error = new HttpError(429, `Too many attempts. Please try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`);
    error.headers = { "Retry-After": String(result.retryAfter) };
    throw error;
  }
  return result;
}
