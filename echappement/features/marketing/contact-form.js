"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { postJson } from "@/lib/client-fetch";
import { Field, FormError } from "@/components/ui/form";

export function ContactForm() {
  const params = useSearchParams();
  const [state, setState] = useState({ status: "idle", fields: {}, error: null });

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setState({ status: "sending", fields: {}, error: null });
    const res = await postJson("/api/contact", data);
    if (res.ok) {
      form.reset();
      setState({ status: "sent", fields: {}, error: null });
    } else {
      setState({ status: "idle", fields: res.fields ?? {}, error: res.error });
    }
  }

  if (state.status === "sent") {
    return (
      <div className="animate-fade-up rounded-panel bg-linen/70 p-8 sm:p-10" role="status">
        <p className="display display-sm">Thank you.</p>
        <p className="mt-4 max-w-md text-ink-soft">Your message has reached the concierge. An advisor will reply by email within one business day.</p>
        <button type="button" className="link-static link mt-8 text-sm text-ink-soft hover:text-ink" onClick={() => setState({ status: "idle", fields: {}, error: null })}>
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-8">
      <div className="grid gap-8 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" required maxLength={120} error={state.fields.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" required maxLength={254} error={state.fields.email} />
      </div>
      <Field label="Subject" name="subject" required maxLength={160} defaultValue={params.get("subject") ?? ""} error={state.fields.subject} />
      <Field label="Message" name="message" as="textarea" rows={6} required maxLength={4000} error={state.fields.message} />
      <FormError message={state.error} />
      <div>
        <button type="submit" className="btn btn-primary" disabled={state.status === "sending"}>
          {state.status === "sending" ? "Sending…" : "Send to the concierge"}
        </button>
      </div>
    </form>
  );
}
