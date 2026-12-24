"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client-fetch";
import { Field, FormError } from "@/components/ui/form";

// Delivery details and confirmation. The server re-checks stock and prices; this form only collects.
export function CheckoutForm({ user, total }) {
  const router = useRouter();
  const [state, setState] = useState({ busy: false, fields: {}, error: null });

  async function onSubmit(e) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    const body = {
      address: { name: f.name, line1: f.line1, line2: f.line2, city: f.city, postcode: f.postcode, country: f.country, phone: f.phone },
      notes: f.notes,
      acceptTerms: f.acceptTerms === "on",
    };
    setState({ busy: true, fields: {}, error: null });
    const res = await postJson("/api/checkout", body);
    if (!res.ok) {
      // Address errors come back as "address.city"; show them on their fields.
      const fields = Object.fromEntries(Object.entries(res.fields ?? {}).map(([k, v]) => [k.replace(/^address\./, ""), v]));
      setState({ busy: false, fields, error: res.error });
      return;
    }
    router.replace(`/account/orders/${res.number}?placed=1`);
    router.refresh();
  }

  const err = state.fields;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-14">
      <fieldset className="grid gap-8">
        <legend className="mb-8 flex items-center gap-3 font-display text-2xl font-medium">
          <span aria-hidden className="num grid size-8 place-items-center rounded-full border border-line-strong text-sm font-normal">1</span>
          Delivery
        </legend>
        <div className="grid gap-8 sm:grid-cols-2">
          <Field label="Recipient" name="name" autoComplete="name" required maxLength={120} defaultValue={user.name} error={err.name} />
          <Field label="Phone" name="phone" type="tel" autoComplete="tel" required maxLength={40} defaultValue={user.phone ?? ""} error={err.phone} hint="For the courier and your advisor." />
        </div>
        <Field label="Address" name="line1" autoComplete="address-line1" required maxLength={160} error={err.line1} />
        <Field label="Apartment, floor, building" name="line2" autoComplete="address-line2" maxLength={160} error={err.line2} />
        <div className="grid gap-8 sm:grid-cols-3">
          <Field label="City" name="city" autoComplete="address-level2" required maxLength={100} error={err.city} />
          <Field label="Postcode" name="postcode" autoComplete="postal-code" required maxLength={20} error={err.postcode} />
          <Field label="Country" name="country" autoComplete="country-name" required maxLength={80} error={err.country} />
        </div>
        <Field label="Notes for your advisor" name="notes" as="textarea" rows={3} maxLength={1000} error={err.notes} hint="Engraving, sizing, a preferred time to call." />
      </fieldset>

      <fieldset>
        <legend className="mb-8 flex items-center gap-3 font-display text-2xl font-medium">
          <span aria-hidden className="num grid size-8 place-items-center rounded-full border border-line-strong text-sm font-normal">2</span>
          Payment
        </legend>
        <div className="rounded-panel border border-line bg-field p-6">
          <p className="font-display text-xl font-medium">Advisor-assisted payment</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">
            No card is taken on this site. Placing the order reserves the watches for you; a client advisor then contacts you to arrange bank transfer or
            payment in the boutique, and insured delivery. The order stays unpaid until the advisor confirms payment.
          </p>
        </div>
      </fieldset>

      <div className="grid gap-6">
        <label className="flex items-start gap-4 text-sm text-ink-soft">
          <input type="checkbox" name="acceptTerms" className="mt-1 size-4 shrink-0 accent-[var(--color-ink)]" aria-invalid={err.acceptTerms ? true : undefined} />
          <span>
            I understand this is a demonstration store: prices are fictional, nothing is charged, and no watch will be shipped. See{" "}
            <Link href="/about" className="link text-ink">
              about this store
            </Link>
            .
          </span>
        </label>
        {err.acceptTerms && <p className="field-error">{err.acceptTerms}</p>}
        <FormError message={state.error} />
        <button type="submit" className="btn btn-primary btn-block sm:w-auto" disabled={state.busy}>
          {state.busy ? "Reserving…" : `Place order · ${total}`}
        </button>
      </div>
    </form>
  );
}
