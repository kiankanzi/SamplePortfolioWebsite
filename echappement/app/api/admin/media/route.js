import { handler, json, readJson } from "@/lib/http";
import { authorize, authorizeMutation } from "@/lib/auth/guards";
import { enforceRateLimit } from "@/lib/rate-limit";
import { mediaInitSchema } from "@/lib/validation";
import { mediaUrl, startUpload } from "@/services/media";
import { listMedia } from "@/services/admin";

// Step 1 of an upload: declare the file, get an id and the chunk size.
export const POST = handler(async (request) => {
  const user = await authorizeMutation(request, "media:write");
  await enforceRateLimit("upload", user.id, { limit: 60, windowSec: 3600 });
  const input = await readJson(request, mediaInitSchema);
  return json(await startUpload(input, user), { status: 201 });
});

// The library, for pickers in the product, brand and model editors.
export const GET = handler(async (request) => {
  await authorize("media:write");
  const sp = new URL(request.url).searchParams;
  const kind = ["IMAGE", "MODEL"].includes(sp.get("kind")) ? sp.get("kind") : "";
  const { rows, page, pages } = await listMedia({ kind, page: sp.get("page") });
  return json({ page, pages, items: rows.map((m) => ({ id: m.id, kind: m.kind, filename: m.filename, alt: m.alt, url: mediaUrl(m) })) });
});
