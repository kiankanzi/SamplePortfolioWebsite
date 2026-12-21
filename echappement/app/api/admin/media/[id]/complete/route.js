import { handler, json } from "@/lib/http";
import { authorizeMutation } from "@/lib/auth/guards";
import { finishUpload, mediaUrl } from "@/services/media";
import { logActivity } from "@/services/activity";

// Step 3: assemble the chunks and publish the file.
export const POST = handler(async (request, { params }) => {
  const user = await authorizeMutation(request, "media:write");
  const { id } = await params;
  const media = await finishUpload(id);
  await logActivity(user, "upload", "media", id, `Uploaded ${media.filename}`);
  return json({ id: media.id, url: mediaUrl(media), kind: media.kind, filename: media.filename, size: media.size });
});
