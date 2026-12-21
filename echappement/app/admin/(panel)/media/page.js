import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guards";
import { listMedia } from "@/services/admin";
import { mediaUrl } from "@/services/media";
import { Empty, PageHeader, Pager, qs } from "@/features/admin/ui";
import { MediaCard, MediaUploader } from "@/features/admin/media-library";

export const metadata = { title: "Media" };
export const instant = false;

const KINDS = { "": "Everything", IMAGE: "Images", MODEL: "3D files" };

export default async function MediaPage({ searchParams }) {
  await requireAdmin("media:write");
  const sp = await searchParams;
  const kind = KINDS[sp.kind] && sp.kind ? sp.kind : "";
  const data = await listMedia({ kind, page: sp.page });
  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Media"
        description="Uploaded images and 3D files. Files are checked by their contents, not just their name, and SVG is not accepted. Large files are sent in pieces."
      />
      <MediaUploader />
      <nav aria-label="Filter" className="mb-6 flex gap-5 text-sm">
        {Object.entries(KINDS).map(([k, label]) => (
          <Link key={k} href={`/admin/media${qs({ kind: k })}`} aria-current={k === kind ? "page" : undefined} className={k === kind ? "text-ivory" : "text-muted hover:text-ivory"}>
            {label}
          </Link>
        ))}
      </nav>
      {data.rows.length ? (
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 lg:grid-cols-5 2xl:grid-cols-7">
          {data.rows.map((m) => (
            <MediaCard key={m.id} item={{ id: m.id, kind: m.kind, filename: m.filename, alt: m.alt, size: m.size, url: mediaUrl(m), uploadedBy: m.uploadedBy?.name }} />
          ))}
        </ul>
      ) : (
        <Empty>Nothing uploaded yet. The seeded catalogue images live in /public and don&apos;t appear here.</Empty>
      )}
      <Pager {...data} href={(page) => `/admin/media${qs({ kind, page })}`} />
    </>
  );
}
