// Shown while any page in the boutique loads: the shape of a typical page, not a spinner.
export default function Loading() {
  return (
    <div className="shell pb-28 pt-[calc(var(--header-h)+3.5rem)] sm:pt-[calc(var(--header-h)+5rem)]" role="status" aria-live="polite">
      <span className="sr-only">Loading…</span>
      <div aria-hidden>
        <div className="skeleton h-4 w-40" />
        <div className="skeleton mt-8 h-14 w-full max-w-2xl sm:h-20" />
        <div className="skeleton mt-6 h-5 w-full max-w-lg" />
        <ul className="mt-16 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <li key={i}>
              <div className="skeleton aspect-[4/5] rounded-tile" />
              <div className="skeleton mt-4 h-3.5 w-20" />
              <div className="skeleton mt-3 h-5 w-3/4" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
