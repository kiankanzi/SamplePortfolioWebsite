import { db } from "@/lib/db";
import { handler, json, readJson } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { settingsSchema } from "@/lib/validation";
import { logActivity } from "@/services/activity";
import { revalidateSettings } from "@/services/revalidate";

export const PUT = handler(async (request) => {
  const user = await authorizeMutation(request, "settings:write");
  const value = await readJson(request, settingsSchema);
  await db.setting.upsert({ where: { key: "site" }, update: { value }, create: { key: "site", value } });
  await logActivity(user, "update", "settings", "site", "Updated store settings");
  revalidateSettings();
  return json({ ok: true });
});
