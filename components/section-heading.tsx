import type { ReactNode } from "react";

/* Section opener: a small mono index ("01 / STUDIO") above the heading. */
export function SectionHeading({
  index,
  label,
  title,
  children,
  id,
}: {
  index: string;
  label: string;
  title: ReactNode;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="tag flex items-center justify-end gap-2 text-muted" dir="ltr">
        <span className="text-accent">{index}</span>
        <span className="h-px w-6 bg-line" />
        <span>{label}</span>
      </p>
      <h2
        id={id}
        className="mt-5 text-3xl leading-[1.35] font-extrabold tracking-tight text-balance md:text-[2.75rem] md:leading-[1.3]"
      >
        {title}
      </h2>
      {children ? (
        <p className="mt-5 text-lg leading-8 text-muted text-pretty">{children}</p>
      ) : null}
    </div>
  );
}
