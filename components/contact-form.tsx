"use client";

import { useState, type FormEvent } from "react";
import { projectTypes } from "@/lib/content";

type Errors = Partial<Record<"name" | "contact" | "message" | "form", string>>;

const emailRe = /^\S+@\S+\.\S+$/;
const phoneRe = /^[+\d۰-۹\s()-]{8,}$/;

const field =
  "mt-2 block w-full rounded-xl border border-line bg-paper px-4 py-3 text-base outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-accent focus:ring-4 focus:ring-accent-soft aria-[invalid=true]:border-red-500";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const next: Errors = {};
    if (!data.name?.trim()) next.name = "نام خود را بنویسید.";
    const contact = (data.contact ?? "").trim();
    if (!emailRe.test(contact) && !phoneRe.test(contact)) next.contact = "ایمیل یا شماره تماس معتبر وارد کنید.";
    if ((data.message ?? "").trim().length < 10) next.message = "کمی بیشتر بنویسید.";
    setErrors(next);
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("idle");
      setErrors({ form: "ارسال انجام نشد. دوباره تلاش کنید." });
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex min-h-[22rem] flex-col items-center justify-center rounded-3xl border border-line bg-paper p-8 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-accent text-xl text-paper">✓</span>
        <h3 className="mt-5 text-xl font-bold">پیام شما رسید</h3>
        <p className="mt-2 text-muted">ظرف یک روز کاری پاسخ می‌دهیم.</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-ink"
        >
          پیام دیگر
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="rounded-3xl border border-line bg-paper p-5 shadow-[0_30px_80px_-50px_rgba(11,11,15,0.35)] md:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">نام</span>
          <input
            name="name"
            autoComplete="name"
            className={field}
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "err-name" : undefined}
          />
          {errors.name && <span id="err-name" className="mt-1.5 block text-sm text-red-600">{errors.name}</span>}
        </label>

        <label className="block">
          <span className="text-sm font-medium">ایمیل یا شماره تماس</span>
          <input
            name="contact"
            dir="ltr"
            inputMode="email"
            autoComplete="email"
            className={`${field} text-left`}
            aria-invalid={!!errors.contact}
            aria-describedby={errors.contact ? "err-contact" : undefined}
          />
          {errors.contact && <span id="err-contact" className="mt-1.5 block text-sm text-red-600">{errors.contact}</span>}
        </label>
      </div>

      <fieldset className="mt-5">
        <legend className="text-sm font-medium">نوع پروژه</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {projectTypes.map((t, i) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="type" value={t} defaultChecked={i === 0} className="peer sr-only" />
              <span className="inline-flex h-10 items-center rounded-full border border-line px-4 text-sm transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent hover:border-ink">
                {t}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-5 block">
        <span className="text-sm font-medium">دربارهٔ پروژه</span>
        <textarea
          name="message"
          rows={3}
          className={`${field} resize-y leading-7`}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "err-message" : undefined}
        />
        {errors.message && <span id="err-message" className="mt-1.5 block text-sm text-red-600">{errors.message}</span>}
      </label>

      {errors.form && (
        <p role="alert" className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.form}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-6 inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-accent px-8 font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-accent-strong active:scale-[0.98] disabled:opacity-60 sm:w-auto"
      >
        {status === "sending" ? "در حال ارسال…" : "ارسال"}
        <span aria-hidden="true">←</span>
      </button>
    </form>
  );
}
