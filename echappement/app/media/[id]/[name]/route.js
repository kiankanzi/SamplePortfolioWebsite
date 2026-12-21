import { db } from "@/lib/db";
import { readMedia } from "@/services/media";

// Serves uploaded files. URLs contain the media id, so responses can be cached for a year.
export async function GET(_request, { params }) {
  const { id } = await params;
  if (!/^[a-z0-9]{10,40}$/.test(id)) return new Response("Not found", { status: 404 });
  const media = await db.media.findUnique({ where: { id } });
  if (!media || media.status !== "READY") return new Response("Not found", { status: 404 });
  try {
    const { body } = await readMedia(media);
    return new Response(body, {
      headers: {
        "Content-Type": media.mimeType,
        "Content-Length": String(media.size),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Disposition": `inline; filename="${media.filename.replace(/"/g, "")}"`,
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
