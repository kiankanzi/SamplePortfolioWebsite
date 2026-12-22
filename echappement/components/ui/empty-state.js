// One empty state for every list that can have nothing in it (bag, wishlist, checkout…):
// say what is missing, how to fix it, and give a next step.
export function EmptyState({ title, children, actions }) {
  return (
    <div className="rounded-sm border border-line bg-linen/60 px-6 py-16 text-center sm:py-24">
      <p className="display display-sm text-balance">{title}</p>
      {children && <p className="mx-auto mt-4 max-w-md text-pretty text-ink-soft">{children}</p>}
      {actions && <div className="mt-9 flex flex-wrap justify-center gap-3">{actions}</div>}
    </div>
  );
}
