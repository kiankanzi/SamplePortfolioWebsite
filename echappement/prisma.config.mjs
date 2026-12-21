// Prisma CLI configuration (migrate, generate, seed). The app itself connects through
// lib/db.js. Environment variables come from the shell or from .env in development.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.js",
  },
  datasource: {
    // Migrations need a direct connection: a transaction-mode pooler (PgBouncer) breaks
    // Prisma Migrate's advisory lock. Neon on Vercel provides DATABASE_URL_UNPOOLED for this.
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
  },
});
