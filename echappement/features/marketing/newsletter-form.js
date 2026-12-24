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
      <label htmlFor="newsletter-email" className="text-sm text-stone">Email address</label>
      <div className="flex items-center gap-3 border-b border-line-strong transition-colors focus-within:border-brass">
        <input
          id="newsletter-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          className="h-13 w-full min-w-0 bg-transparent text-base outline-none placeholder:text-hush"
          aria-invalid={state.status === "error"}
          aria-describedby="newsletter-status"
        />
        <button type="submit" disabled={state.status === "loading"} className="group/go inline-flex h-13 shrink-0 items-center gap-2 text-[0.9375rem] font-medium transition-colors hover:text-brass disabled:opacity-50">
          {state.status === "loading" ? "Sending…" : "Subscribe"}
          <ArrowRight className="size-4 transition-transform duration-300 ease-lux group-hover/go:translate-x-1" strokeWidth={1.4} aria-hidden />
        </button>
      </div>
      <p id="newsletter-status" aria-live="polite" className={`mt-3 min-h-5 text-sm ${state.status === "error" ? "text-danger" : "text-ink-soft"}`}>
        {state.message}
      </p>
    </form>
  );
}
