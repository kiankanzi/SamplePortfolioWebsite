import { Suspense } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/escape-wheel";
import { AdminLoginForm } from "@/features/admin/admin-login-form";

export const metadata = { title: "Atelier sign-in", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <main id="main" className="grid min-h-dvh place-items-center px-5 py-16">
      <div className="w-full max-w-sm">
        <Link href="/" aria-label="Échappement, home">
          <Wordmark />
        </Link>
        <h1 className="mt-14 font-display text-4xl">The atelier</h1>
        <p className="mt-3 text-sm text-ivory-dim">Staff sign-in for the catalogue, orders and clients.</p>
        <div className="mt-10">
          <Suspense fallback={<div className="h-64" />}>
            <AdminLoginForm />
          </Suspense>
        </div>
        <p className="mt-10 text-xs leading-relaxed text-muted">Sessions expire after 30 days. Sign-in attempts are rate-limited and staff sign-ins are recorded in the activity log.</p>
      </div>
    </main>
  );
}
