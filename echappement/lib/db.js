import "server-only";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

/*
  One Prisma client per server process. In development the module is re-evaluated on every
  edit, so the client is parked on globalThis to avoid opening a new pool each time.
  DATABASE_POOL_MAX keeps serverless instances (Vercel) from exhausting Postgres connections;
  point DATABASE_URL at a pooler (PgBouncer, Neon, Supabase…) there.
*/
function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set.");
  const adapter = new PrismaPg({
    connectionString,
    max: Number(process.env.DATABASE_POOL_MAX || 10),
  });
  return new PrismaClient({ adapter });
}

const globalForDb = globalThis;
export const db = globalForDb.__echDb ?? createClient();
if (process.env.NODE_ENV !== "production") globalForDb.__echDb = db;
