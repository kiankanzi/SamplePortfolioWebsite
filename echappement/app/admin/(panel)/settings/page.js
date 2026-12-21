import { requireAdmin } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { DEFAULT_SETTINGS } from "@/lib/settings-defaults";
import { PageHeader } from "@/features/admin/ui";
import { SettingsEditor } from "@/features/admin/editors";

export const metadata = { title: "Settings" };
export const instant = false;

export default async function SettingsPage() {
  await requireAdmin("settings:write");
  const [row, products] = await Promise.all([
    db.setting.findUnique({ where: { key: "site" } }),
    db.product.findMany({ where: { status: "PUBLISHED" }, orderBy: [{ brand: { sortOrder: "asc" } }, { name: "asc" }], select: { slug: true, name: true, brand: { select: { name: true } } } }),
  ]);
  const settings = { ...DEFAULT_SETTINGS, ...(row?.value ?? {}) };
  return (
    <>
      <PageHeader eyebrow="Boutique" title="Settings" description="Store details, the homepage watch, contact information and order totals. Changes are live as soon as they're saved." />
      <SettingsEditor settings={settings} watches={products.map((p) => [p.slug, `${p.brand.name} ${p.name}`])} />
    </>
  );
}
