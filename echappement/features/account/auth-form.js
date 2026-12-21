"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { postJson } from "@/lib/client-fetch";
import { safeNext } from "@/lib/safe-next";
import { Field, FormError } from "@/components/ui/form";

/*
  Sign-in and account creation for clients. On success the server has set the session
  cookie (HttpOnly) and merged any bag and wishlist from this browser into the account.
*/
export function AuthForm({ mode }) {
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const [state, setState] = useState({ busy: false, fields: {}, error: null });
  const register = mode === "register";

  async function onSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setState({ busy: true, fields: {}, error: null });
    const res = await postJson(register ? "/api/auth/register" : "/api/auth/login", data);
    if (!res.ok) {
      setState({ busy: false, fields: res.fields ?? {}, error: res.error });
      return;
    }
    // A full navigation, not router.replace: the client router may still hold the signed-out
    // version of the destination (e.g. the redirect from /checkout to /login).
    window.location.replace(next);
  }

  const other = register ? "/login" : "/register";
  const otherHref = params.get("next") ? `${other}?next=${encodeURIComponent(next)}` : other;

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      {register && <Field label="Name" name="name" autoComplete="name" required maxLength={120} error={state.fields.name} />}
      <Field label="Email" name="email" type="email" autoComplete="email" inputMode="email" required maxLength={254} error={state.fields.email} />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={register ? "new-password" : "current-password"}
        required
        minLength={register ? 10 : undefined}
        maxLength={200}
        hint={register ? "At least 10 characters, with a number or a symbol." : undefined}
        error={state.fields.password}
      />
      <FormError message={state.error} />
      <div className="grid gap-5">
        <button type="submit" className="btn btn-primary btn-block" disabled={state.busy}>
          {state.busy ? (register ? "Creating your account…" : "Signing in…") : register ? "Create account" : "Sign in"}
        </button>
        <p className="text-sm text-ivory-dim">
          {register ? "Already a client?" : "New to Échappement?"}{" "}
          <Link href={otherHref} className="link text-ivory">
            {register ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
    </form>
  );
}
