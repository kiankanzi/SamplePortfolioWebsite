import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { DEFAULT_SETTINGS } from "@/lib/settings-defaults";

export { DEFAULT_SETTINGS };

/*
  Website settings, editable in Admin → Settings. Stored as one JSON row ("site") and merged
  over these defaults, so adding a new setting never needs a migration.
*/

export async function getSettings() {
  "use cache";
  cacheLife("days");
  cacheTag("settings");
  const row = await db.setting.findUnique({ where: { key: "site" } });
  return { ...DEFAULT_SETTINGS, ...(row?.value ?? {}) };
}
