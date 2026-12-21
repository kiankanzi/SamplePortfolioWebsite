import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { AdminNav } from "@/features/admin/admin-nav";

export const metadata = { title: { default: "Atelier", template: "%s · Atelier" }, robots: { index: false, follow: false } };

// Private and per request: no static shell to validate.
export const instant = false;

export default async function PanelLayout({ children }) {
  const user = await requireAdmin();
  const unread = await db.contactMessage.count({ where: { handled: false } });
  return (
    <div className="lg:flex">
      <AdminNav user={{ name: user.name, role: user.role, status: user.status }} unread={unread} />
      <main id="main" className="min-w-0 flex-1 px-4 pb-24 pt-8 sm:px-8 lg:px-12 lg:pt-12">
        {children}
      </main>
    </div>
  );
}
