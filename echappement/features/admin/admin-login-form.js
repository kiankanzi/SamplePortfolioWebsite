"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { postJson } from "@/lib/client-fetch";
import { Field, FormError } from "@/components/ui/form";

export function AdminLoginForm() {
  const params = useSearchParams();
  const raw = params.get("next") ?? "";
  const next = raw.startsWith("/admin") && !raw.startsWith("/admin/login") ? raw : "/admin";
  const [state, setState] = useState({
    busy: false,
    fields: {},
    error: params.get("denied") ? "This account doesn't have access to the atelier. Sign in with a staff account." : null,
  });

  async function onSubmit(e) {
    e.preventDefault();
    setState({ busy: true, fields: {}, error: null });
    const res = await postJson("/api/auth/login?scope=admin", Object.fromEntries(new FormData(e.currentTarget)));
    if (!res.ok) return setState({ busy: false, fields: res.fields ?? {}, error: res.error });
    window.location.replace(next);
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      <Field label="Email" name="email" type="email" autoComplete="username" required maxLength={254} error={state.fields.email} />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required maxLength={200} error={state.fields.password} />
      <FormError message={state.error} />
      <button type="submit" className="btn btn-primary btn-block" disabled={state.busy}>
        {state.busy ? "Signing in…" : "Enter the atelier"}
      </button>
    </form>
  );
}
