// Labelled form controls with inline errors, styled as single underlines.
export function Field({ label, name, as = "input", error, hint, className = "", ...props }) {
  const id = `f-${name}`;
  const Tag = as;
  const describedBy = [error ? `${id}-error` : null, hint ? `${id}-hint` : null].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id} className="field-label">
        {label}
        {props.required ? "" : <span className="ml-2 normal-case tracking-normal text-stone">optional</span>}
      </label>
      <Tag id={id} name={name} className={`input ${as === "textarea" ? "min-h-32 resize-y" : ""}`} aria-invalid={error ? true : undefined} aria-describedby={describedBy} {...props} />
      {hint && !error && (
        <p id={`${id}-hint`} className="text-xs text-stone">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="animate-fade-in rounded-control bg-danger/8 px-4 py-3 text-sm text-danger">
      {message}
    </p>
  );
}
