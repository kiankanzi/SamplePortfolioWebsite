import "server-only";
import { headers } from "next/headers";
import { z } from "zod";

export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function json(data, init) {
  return Response.json(data, { ...init, headers: { "Cache-Control": "no-store", ...init?.headers } });
}

// Wrap a route handler: turns thrown HttpErrors and Zod errors into JSON responses and keeps
// stack traces out of production responses.
export function handler(fn) {
  return async (request, context) => {
    try {
      return await fn(request, context);
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: error.message, ...(error.details ?? {}) }, { status: error.status, headers: error.headers });
      }
      if (error instanceof z.ZodError) {
        return json({ error: "Please check the highlighted fields.", fields: fieldErrors(error) }, { status: 422 });
      }
      if (error?.digest?.startsWith?.("NEXT_")) throw error;
      console.error(error);
      return json({ error: "Something went wrong on our side. Please try again." }, { status: 500 });
    }
  };
}

export function fieldErrors(error) {
  const out = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "_";
    out[key] ??= issue.message;
  }
  return out;
}

export async function readJson(request, schema) {
  let body;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, "The request body must be JSON.");
  }
  return schema.parse(body);
}

/*
  Cookie-authenticated mutations must come from our own pages. SameSite=Lax cookies already
  stop most cross-site requests; checking Origin closes the rest (and old browsers).
*/
export function assertSameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) {
    if (request.headers.get("sec-fetch-site") === "cross-site") throw new HttpError(403, "Cross-site request refused.");
    return;
  }
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  let originHost;
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new HttpError(403, "Cross-site request refused.");
  }
  const allowed = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (originHost !== host && !allowed.includes(origin)) throw new HttpError(403, "Cross-site request refused.");
}

export async function clientIp() {
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim().slice(0, 64);
}
