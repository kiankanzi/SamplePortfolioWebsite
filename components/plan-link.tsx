"use client";

import { useRef } from "react";
import { useT } from "@/components/i18n";
import { PillLink } from "@/components/ui";
import { shownAll } from "@/lib/scroll";

/*
  Takes the visitor's plan to the contact form: picks the project type and starts the
  message with the chosen extras. A message the visitor wrote is never replaced.
*/
export function PlanLink() {
  const t = useT();
  const filled = useRef("");

  const carry = () => {
    const row = shownAll<HTMLDetailsElement>("#plan details[open]")[0];
    const form = shownAll<HTMLFormElement>("#contact form")[0];
    if (!row || !form) return;
    for (const type of form.querySelectorAll<HTMLInputElement>("[name=type]")) {
      if (type.value === row.dataset.type) type.checked = true;
    }
    const message = form.querySelector<HTMLTextAreaElement>("[name=message]");
    if (!message || (message.value && message.value !== filled.current)) return;
    const extras = [...row.querySelectorAll<HTMLInputElement>(":checked")].map((el) => el.value);
    message.value = extras.length ? `${t.plan.message} ${extras.join(t.dir === "rtl" ? "، " : ", ")}\n` : "";
    filled.current = message.value;
  };

  return (
    <PillLink href="#contact" tone="accent" onClick={carry} className="max-sm:w-full max-sm:justify-center">
      {t.plan.cta}
    </PillLink>
  );
}
