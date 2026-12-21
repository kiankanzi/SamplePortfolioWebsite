"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";

export function NewsletterForm() {
  const [state, setState] = useState({ status: "idle", message: "" });

  async function onSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = new FormData(form).get("email");
    setState({ status: "loading", message: "" });
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.fields?.email || data.error || "Please try again.");
      form.reset();
      setState({ status: "done", message: "Thank you. The next letter will find you." });
    } catch (err) {
      setState({ status: "error", message: err.message });
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 max-w-md" noValidate>
      <label htmlFor="newsletter-email" className="field-label">Email address</label>
      <div className="mt-2 flex items-center border-b border-line-strong transition-colors focus-within:border-gold">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="h-12 w-full bg-transparent text-base outline-none placeholder:text-muted/70"
          aria-invalid={state.status === "error"}
          aria-describedby="newsletter-status"
        />
        <button type="submit" disabled={state.status === "loading"} className="grid size-12 shrink-0 place-items-center text-ivory-dim transition-colors hover:text-gold" aria-label="Subscribe">
          <ArrowRight className="size-5" strokeWidth={1.3} />
        </button>
      </div>
      <p id="newsletter-status" aria-live="polite" className={`mt-3 min-h-5 text-sm ${state.status === "error" ? "text-danger" : "text-ivory-dim"}`}>
        {state.message}
      </p>
    </form>
  );
}
