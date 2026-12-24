import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { requireUser } from "@/lib/auth/guards";
import { getUserOrders } from "@/services/orders";
import { ORDER_STATUS_LABELS, formatDate, formatPrice } from "@/lib/format";
import { PasswordForm, ProfileForm, SignOutButton } from "@/features/account/account-forms";

export const metadata = { title: "Your account", robots: { index: false } };

async function Account() {
  const user = await requireUser("/account");
  const orders = await getUserOrders(user.id);
  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow text-stone">Client account</p>
          <h1 className="display display-lg mt-5">Good to see you, {user.name.split(" ")[0]}.</h1>
          <p className="mt-4 text-sm text-stone">Client since {formatDate(user.createdAt)}</p>
        </div>
        <SignOutButton className="btn btn-outline btn-sm" />
      </header>

      <section aria-labelledby="orders" className="mt-20">
        <h2 id="orders" className="eyebrow border-t border-line pt-6 text-stone">
          Orders
        </h2>
        {orders.length ? (
          <ul className="mt-6">
            {orders.map((o) => (
              <li key={o.id} className="border-b border-line">
                <Link href={`/account/orders/${o.number}`} className="group grid grid-cols-[auto_1fr] items-center gap-5 py-6 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-8">
                  <span className="flex -space-x-6">
                    {o.items.slice(0, 3).map((it, i) => (
                      <span key={i} className="relative tile size-16 border-2 border-paper">
                        {it.imageUrl && <Image src={it.imageUrl} alt="" fill sizes="64px" className="object-contain" />}
                      </span>
                    ))}
                  </span>
                  <span className="min-w-0">
                    <span className="num block text-sm transition-colors group-hover:text-brass">{o.number}</span>
                    <span className="mt-1 block truncate text-xs text-stone">
                      {formatDate(o.createdAt)} · {o.items.map((it) => `${it.brandName} ${it.productName}`).join(", ")}
                    </span>
                  </span>
                  <span className="text-xs text-ink-soft">{ORDER_STATUS_LABELS[o.status]}</span>
                  <span className="num text-sm">{formatPrice(o.totalCents, o.currency)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="py-10">
            <p className="text-ink-soft">No orders yet. Watches you reserve will appear here, with their progress.</p>
            <Link href="/watches" className="btn btn-outline btn-sm mt-6">
              Explore the watches
            </Link>
          </div>
        )}
      </section>

      <div className="mt-20 grid gap-16 lg:grid-cols-2">
        <section aria-labelledby="details">
          <h2 id="details" className="eyebrow border-t border-line pt-6 text-stone">
            Your details
          </h2>
          <div className="mt-10">
            <ProfileForm user={{ name: user.name, phone: user.phone, email: user.email }} />
          </div>
        </section>
        <section aria-labelledby="security">
          <h2 id="security" className="eyebrow border-t border-line pt-6 text-stone">
            Password
          </h2>
          <div className="mt-10">
            <PasswordForm />
          </div>
        </section>
      </div>
    </>
  );
}

export default function AccountPage() {
  return (
    <section className="shell pb-32 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]">
      <Suspense fallback={<div className="skeleton h-[32rem]" />}>
        <Account />
      </Suspense>
    </section>
  );
}
