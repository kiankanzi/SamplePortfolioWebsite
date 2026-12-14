"use client";

import { useId, useRef, useState, type ReactNode } from "react";

/*
  A list that shows the first `limit` items on phones and the rest behind a
  "view more" button. From the md breakpoint up every item is always shown.
*/
export function ShowMore({
  items,
  limit,
  className = "",
  itemClassName = "",
  label = "مشاهدهٔ بیشتر",
}: {
  items: ReactNode[];
  limit: number;
  className?: string;
  itemClassName?: string;
  label?: string;
}) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const id = useId();
  const hiddenCount = items.length - limit;

  return (
    <>
      <ul id={id} ref={listRef} className={className}>
        {items.map((item, i) => (
          <li
            key={i}
            tabIndex={i === limit ? -1 : undefined}
            className={`outline-none ${itemClassName} ${!open && i >= limit ? "max-md:hidden" : ""}`}
          >
            {item}
          </li>
        ))}
      </ul>
      {hiddenCount > 0 && !open ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            setOpen(true);
            // Move focus to the first item that just appeared.
            requestAnimationFrame(() => {
              const first = listRef.current?.children[limit] as HTMLElement | undefined;
              (first?.querySelector<HTMLElement>("a,button") ?? first)?.focus({ preventScroll: true });
            });
          }}
          className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full border border-line font-medium transition-[border-color,transform] duration-200 hover:border-ink active:scale-[0.98] md:hidden"
        >
          {label}
          <span className="text-faint">({new Intl.NumberFormat("fa-IR").format(hiddenCount)})</span>
          <span aria-hidden="true" className="text-accent">
            ↓
          </span>
        </button>
      ) : null}
    </>
  );
}
