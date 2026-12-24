import { Suspense } from "react";
import Image from "next/image";
import { AuthForm } from "./auth-form";

// Shared layout for /login and /register: the form beside a quiet studio still.
export function AuthPage({ mode, title, lede }) {
  return (
    <section className="grid min-h-[100svh] lg:grid-cols-2">
      <div className="shell flex flex-col justify-center pb-20 pt-[calc(var(--header-h)+3rem)] lg:max-w-xl lg:pl-[max(var(--gutter),calc((100vw-104rem)/2+var(--gutter)))] lg:pr-12">
        <p className="eyebrow text-stone">{mode === "register" ? "Create an account" : "Client sign-in"}</p>
        <h1 className="display display-md mt-5 text-balance">{title}</h1>
        <p className="mt-5 max-w-md text-ink-soft">{lede}</p>
        <div className="mt-12 max-w-md">
          <Suspense fallback={<div className="h-72" />}>
            <AuthForm mode={mode} />
          </Suspense>
        </div>
      </div>
      <div className="stage stage-fade relative hidden lg:block">
        <Image src="/editorial/anatomy-exploded.webp" alt="" fill sizes="50vw" className="object-contain object-bottom px-12 pt-24" />
      </div>
    </section>
  );
}
