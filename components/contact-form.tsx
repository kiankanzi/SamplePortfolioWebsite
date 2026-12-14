"use client";

import { useState, type FormEvent } from "react";
import { budgets, projectTypes } from "@/lib/content";

type Errors = Partial<Record<"name" | "email" | "message" | "form", string>>;

const field =
  "mt-2 block w-full rounded-xl border border-line bg-paper px-4 py-3.5 text-base outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-accent focus:ring-4 focus:ring-accent-soft aria-[invalid=true]:border-red-500";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [errors, setErrors] = useState<Errors>({});

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;

    const next: Errors = {};
    if (!data.name?.trim()) next.name = "نام خود را بنویسید.";
    if (!/^\S+@\S+\.\S+$/.test(data.email ?? "")) next.email = "یک ایمیل معتبر وارد کنید.";
    if ((data.message ?? "").trim().length < 10) next.message = "کمی بیشتر دربارهٔ پروژه بنویسید.";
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
      setErrors({ form: "ارسال انجام نشد. لطفاً دوباره تلاش کنید یا به ما ایمیل بزنید." });
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex min-h-[30rem] flex-col items-center justify-center rounded-3xl border border-line bg-paper p-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent text-2xl text-paper">✓</span>
        <h3 className="mt-6 text-2xl font-bold">درخواست شما رسید</h3>
        <p className="mt-3 max-w-sm leading-8 text-muted">
          ظرف یک روز کاری با شما تماس می‌گیریم تا دربارهٔ جزئیات پروژه صحبت کنیم.
        </p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-8 rounded-full border border-line px-5 py-2.5 text-sm transition-colors hover:border-ink"
        >
          ارسال درخواست دیگر
        </button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="rounded-3xl border border-line bg-paper p-6 shadow-[0_30px_80px_-50px_rgba(11,11,15,0.35)] md:p-10"
    >
      <div className="grid gap-6 md:grid-cols-2">
        <label className="block">
          <span className="text-sm font-medium">نام و نام خانوادگی</span>
          <input
            name="name"
            autoComplete="name"
            className={field}
            placeholder="مثلاً سارا محمدی"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "err-name" : undefined}
          />
          {errors.name && <span id="err-name" className="mt-2 block text-sm text-red-600">{errors.name}</span>}
        </label>

        <label className="block">
          <span className="text-sm font-medium">ایمیل</span>
          <input
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            className={`${field} text-left`}
            placeholder="you@company.com"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "err-email" : undefined}
          />
          {errors.email && <span id="err-email" className="mt-2 block text-sm text-red-600">{errors.email}</span>}
        </label>

        <label className="block">
          <span className="text-sm font-medium">
            شماره تماس <span className="text-faint">(اختیاری)</span>
          </span>
          <input name="phone" type="tel" dir="ltr" autoComplete="tel" className={`${field} text-left`} placeholder="0912 000 0000" />
        </label>

        <label className="block">
          <span className="text-sm font-medium">
            نام شرکت یا برند <span className="text-faint">(اختیاری)</span>
          </span>
          <input name="company" autoComplete="organization" className={field} />
        </label>
      </div>

      <fieldset className="mt-8">
        <legend className="text-sm font-medium">نوع پروژه</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {projectTypes.map((t, i) => (
            <label key={t} className="cursor-pointer">
              <input type="radio" name="type" value={t} defaultChecked={i === 0} className="peer sr-only" />
              <span className="inline-flex h-11 items-center rounded-full border border-line px-4 text-sm transition-colors peer-checked:border-accent peer-checked:bg-accent-soft peer-checked:text-accent-strong peer-focus-visible:ring-2 peer-focus-visible:ring-accent hover:border-ink">
                {t}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="mt-8 block">
        <span className="text-sm font-medium">بودجهٔ تقریبی</span>
        <select name="budget" className={`${field} appearance-none`} defaultValue={budgets[1]}>
          {budgets.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
      </label>

      <label className="mt-6 block">
        <span className="text-sm font-medium">دربارهٔ پروژه بنویسید</span>
        <textarea
          name="message"
          rows={5}
          className={`${field} resize-y leading-7`}
          placeholder="کسب‌وکارتان چیست، چه سایتی لازم دارید و چه زمانی؟"
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "err-message" : undefined}
        />
        {errors.message && <span id="err-message" className="mt-2 block text-sm text-red-600">{errors.message}</span>}
      </label>

      {errors.form && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {errors.form}
        </p>
      )}

      <div className="mt-8 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm leading-6 text-muted">پاسخ ما ظرف یک روز کاری.</p>
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex h-13 items-center justify-center gap-3 rounded-full bg-accent px-8 font-medium text-paper transition-[background-color,transform] duration-200 hover:bg-accent-strong active:scale-[0.97] disabled:opacity-60"
        >
          {status === "sending" ? "در حال ارسال…" : "ارسال درخواست"}
          <span aria-hidden="true">←</span>
        </button>
      </div>
    </form>
  );
}
