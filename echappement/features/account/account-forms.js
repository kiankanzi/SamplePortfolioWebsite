"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { postJson } from "@/lib/client-fetch";
import { Field, FormError } from "@/components/ui/form";
import { useShopActions } from "@/features/shop/shop-provider";

function useForm(url, method, { onDone, reset } = {}) {
  const [state, setState] = useState({ busy: false, fields: {}, error: null, done: false });
  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setState({ busy: true, fields: {}, error: null, done: false });
    const res = await postJson(url, Object.fromEntries(new FormData(form)), method);
    if (!res.ok) return setState({ busy: false, fields: res.fields ?? {}, error: res.error, done: false });
    if (reset) form.reset();
    setState({ busy: false, fields: {}, error: null, done: true });
    onDone?.();
  }
  return [state, onSubmit];
}

export function ProfileForm({ user }) {
  const router = useRouter();
  const { notify } = useShopActions();
  const [state, onSubmit] = useForm("/api/account/profile", "PATCH", {
    onDone: () => {
      notify("Your details are saved.", "success");
      router.refresh();
    },
  });
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      <Field label="Name" name="name" autoComplete="name" required maxLength={120} defaultValue={user.name} error={state.fields.name} />
      <Field label="Phone" name="phone" type="tel" autoComplete="tel" maxLength={40} defaultValue={user.phone ?? ""} error={state.fields.phone} />
      <div className="field">
        <span className="field-label">Email</span>
        <p className="py-2 text-ink-soft">{user.email}</p>
        <p className="text-xs text-stone">To change your sign-in email, please contact the concierge.</p>
      </div>
      <FormError message={state.error} />
      <div>
        <button type="submit" className="btn btn-outline" disabled={state.busy}>
          {state.busy ? "Saving…" : "Save details"}
        </button>
      </div>
    </form>
  );
}

export function PasswordForm() {
  const { notify } = useShopActions();
  const [state, onSubmit] = useForm("/api/account/password", "POST", {
    reset: true,
    onDone: () => notify("Password changed. Other devices have been signed out.", "success"),
  });
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      <Field label="Current password" name="current" type="password" autoComplete="current-password" required maxLength={200} error={state.fields.current} />
      <Field
        label="New password"
        name="next"
        type="password"
        autoComplete="new-password"
        required
        minLength={10}
        maxLength={200}
        hint="At least 10 characters, with a number or a symbol."
        error={state.fields.next}
      />
      <FormError message={state.error} />
      <div>
        <button type="submit" className="btn btn-outline" disabled={state.busy}>
          {state.busy ? "Changing…" : "Change password"}
        </button>
      </div>
    </form>
  );
}

export function SignOutButton({ className = "" }) {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      className={className}
      onClick={async () => {
        setBusy(true);
        await postJson("/api/auth/logout");
        // Full navigation: drop every page the client router cached while signed in.
        window.location.replace("/");
      }}
    >
      {busy ? "Signing out…" : "Sign out"}
    </button>
  );
}

export function CancelOrderButton({ number }) {
  const router = useRouter();
  const { notify } = useShopActions();
  const [stage, setStage] = useState("idle");
  const [error, setError] = useState(null);

  if (stage === "confirm" || stage === "busy") {
    return (
      <div className="grid animate-fade-in gap-4 rounded-panel border border-line p-5" role="group" aria-label="Confirm cancellation">
        <p className="text-sm">Cancel order {number}? The watches go back on sale.</p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={stage === "busy"}
            onClick={async () => {
              setStage("busy");
              const res = await postJson(`/api/orders/${encodeURIComponent(number)}/cancel`);
              if (!res.ok) {
                setError(res.error);
                setStage("idle");
                return;
              }
              notify(`Order ${number} is cancelled.`);
              setStage("idle");
              router.refresh();
            }}
          >
            {stage === "busy" ? "Cancelling…" : "Cancel the order"}
          </button>
          <button type="button" className="btn btn-sm btn-outline" disabled={stage === "busy"} onClick={() => setStage("idle")}>
            Keep it
          </button>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      <button type="button" className="link w-fit text-sm text-ink-soft hover:text-ink" onClick={() => setStage("confirm")}>
        Cancel this order
      </button>
      <FormError message={error} />
    </div>
  );
}
