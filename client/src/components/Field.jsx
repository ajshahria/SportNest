import { useId } from "react";

/**
 * Label, control and error message, wired together for screen readers.
 * `children` receives the attributes to spread on the control.
 */
export function Field({ label, error, hint, children }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      {children({
        id,
        className: "input",
        "aria-invalid": Boolean(error),
        "aria-describedby": error || hint ? `${id}-note` : undefined,
      })}
      {(error || hint) && (
        <p
          id={`${id}-note`}
          className={`mt-1.5 text-sm ${error ? "font-medium text-flag-text" : "text-muted"}`}
        >
          {error?.message ?? hint}
        </p>
      )}
    </div>
  );
}
