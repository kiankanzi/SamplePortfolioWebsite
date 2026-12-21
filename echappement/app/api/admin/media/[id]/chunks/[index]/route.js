import { handler, json, HttpError } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { CHUNK_SIZE, writeChunk } from "@/services/media";

// Step 2: send each chunk as the raw request body.
export const PUT = handler(async (request, { params }) => {
  await authorizeMutation(request, "media:write");
  const { id, index } = await params;
  const length = Number(request.headers.get("content-length") || 0);
  if (length > CHUNK_SIZE) throw new HttpError(413, "Chunk too large.");
  const bytes = Buffer.from(await request.arrayBuffer());
  await writeChunk(id, Number(index), bytes);
  return json({ ok: true });
});
