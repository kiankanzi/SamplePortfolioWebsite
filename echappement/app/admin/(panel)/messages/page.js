import { requireAdmin } from "@/lib/auth/guards";
import { listMessages } from "@/services/admin";
import { formatDateTime } from "@/lib/format";
import { Badge, Empty, PageHeader } from "@/features/admin/ui";
import { MessageToggle } from "@/features/admin/message-toggle";

export const metadata = { title: "Messages" };
export const instant = false;

export default async function MessagesPage() {
  await requireAdmin("orders:read");
  const messages = await listMessages();
  return (
    <>
      <PageHeader eyebrow="Clients" title="Messages" description="Enquiries from the contact form, newest first. Reply by email, then mark them answered." />
      {messages.length ? (
        <ul className="border-t border-line">
          {messages.map((m) => (
            <li key={m.id} className={`grid gap-3 border-b border-line py-6 sm:grid-cols-[1fr_auto] sm:gap-8 ${m.handled ? "opacity-60" : ""}`}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="font-display text-xl">{m.subject}</p>
                  {m.handled ? <Badge>Answered</Badge> : <Badge tone="gold">Waiting</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {m.name} ·{" "}
                  <a className="link" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + m.subject)}`}>
                    {m.email}
                  </a>{" "}
                  · {formatDateTime(m.createdAt)}
                </p>
                <p className="mt-4 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-ivory-dim">{m.message}</p>
              </div>
              <MessageToggle id={m.id} handled={m.handled} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty>No messages yet.</Empty>
      )}
    </>
  );
}
