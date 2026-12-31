"use client";

import { useState, type FormEvent } from "react";
import { useT } from "@/components/i18n";

type Errors = Partial<Record<"name" | "contact" | "message" | "form", string>>;

const emailRe = /^\S+@\S+\.\S+$/;
const phoneRe = /^[+\d۰-۹\s()-]{8,}$/;

const field =
  "mt-2 block w-full rounded-2xl bg-[color-mix(in_srgb,var(--color-void)_45%,transparent)] px-4 py-3 text-base text-ink shadow-[inset_0_1px_2px_rgb(0_0_0/0.28),inset_0_0_0_1px_color-mix(in_srgb,var(--color-over)_10%,transparent)] outline-none transition-[box-shadow,background-color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] placeholder:text-faint focus:bg-[color-mix(in_srgb,var(--color-void)_65%,transparent)] focus:shadow-[inset_0_1px_2px_rgb(0_0_0/0.28),inset_0_0_0_1px_rgb(91_143_240/0.7),0_0_24px_-8px_rgb(91_143_240)] aria-[invalid=true]:shadow-[inset_0_0_0_1px_rgb(248_113_113)]";

export function ContactForm() {
  const t = useT();
  const f = t.form;
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const next: Errors = {};
    if (!data.name?.trim()) next.name = f.errName;
    const contact = (data.contact ?? "").trim();
    if (!emailRe.test(contact) && !phoneRe.test(contact)) next.contact = f.errContact;
    if ((data.message ?? "").trim().length < 10) next.message = f.errMessage;
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      // By name: the fields are only marked invalid once React has rendered the errors.
      form.querySelector<HTMLElement>(`[name=${first}]`)?.focus();
      return;
    }

    setStatus("sending");
    try {
      // Handled by public/api/contact.php on the PHP host.
      const res = await fetch("/api/contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, lang: t.locale }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("idle");
      setErrors({ form: f.errSend });
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="lg lg-strong flex min-h-[22rem] flex-col items-center justify-center rounded-[var(--radius-stage)] p-8 text-center">
        <span className="pill-accent flex size-12 items-center justify-center rounded-full text-xl text-live-on-accent">✓</span>
        <h3 className="mt-5 text-xl font-bold">{f.sentTitle}</h3>
        <p className="mt-2 text-muted">{f.sentText}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="pill pill-light mt-6"
        >
          {f.again}
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="lg lg-strong rounded-[var(--radius-stage)] p-5 md:p-8"
    >
      {/* Hidden from people, screen readers and the keyboard; bots fill it in and the server drops them. */}
      <div aria-hidden="true" className="sr-only">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">{f.name}</span>
          <input
            name="name"
            autoComplete="name"
            className={field}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "err-name" : undefined}
          />
          {errors.name && <span id="err-name" className="mt-1.5 block text-sm text-red-300">{errors.name}</span>}
        </label>

        <label className="block">
          <span className="text-sm font-medium">{f.contact}</span>
          <input
            name="contact"
            dir="ltr"
            inputMode="email"
            autoComplete="email"
            className={`${field} text-left`}
            aria-invalid={!!errors.contact}
            aria-describedby={errors.contact ? "err-contact" : undefined}
          />
          {errors.contact && <span id="err-contact" className="mt-1.5 block text-sm text-red-300">{errors.contact}</span>}
        </label>
      </div>

      {/* The device's own list: light, familiar on phones and complete with keyboard and screen reader support. */}
      <label className="mt-5 block">
        <span className="text-sm font-medium">{f.type}</span>
        <span className="relative block">
          <select name="type" className={`${field} cursor-pointer appearance-none pe-11`}>
            {f.types.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
          <svg
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute end-4 top-1/2 size-4 -translate-y-1/2 text-muted"
          >
            <path d="m4 6 4 4 4-4" />
          </svg>
        </span>
      </label>

      <label className="mt-5 block">
        <span className="text-sm font-medium">{f.message}</span>
        <textarea
          name="message"
          rows={4}
          className={`${field} resize-y leading-7`}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "err-message" : undefined}
        />
        {errors.message && <span id="err-message" className="mt-1.5 block text-sm text-red-300">{errors.message}</span>}
      </label>

      {errors.form && (
        <p role="alert" className="mt-4 rounded-xl bg-red-500/15 px-4 py-3 text-sm text-red-300">
          {errors.form}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="pill pill-accent group mt-6 w-full justify-center disabled:opacity-60 sm:w-auto"
      >
        <span aria-hidden="true" className="pill-arrow">
          {t.arrow}
        </span>
        <span>{status === "sending" ? f.sending : f.send}</span>
        <span aria-hidden="true" className="pill-dot" />
      </button>
    </form>
  );
}
