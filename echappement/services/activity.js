import "server-only";
import { db } from "@/lib/db";

// Admin activity feed. Logging never blocks or fails the action it records.
export async function logActivity(actor, action, entity, entityId, summary) {
  try {
    await db.activityLog.create({
      data: { actorId: actor?.id ?? null, action, entity, entityId: entityId ?? null, summary: summary.slice(0, 300) },
    });
  } catch (error) {
    console.error("activity log failed", error);
  }
}
