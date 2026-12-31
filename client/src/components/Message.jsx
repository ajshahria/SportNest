/** Fills the space where content would be: empty results, errors, dead ends. */
export function Message({ title, children, action }) {
  return (
    <div className="grid min-h-72 place-items-center rounded border border-dashed border-field-line px-6 py-14 text-center">
      <div className="grid max-w-md justify-items-center gap-3">
        <h2 className="subheading">{title}</h2>
        <p className="text-muted">{children}</p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

export function LoadError({ error, onRetry }) {
  return (
    <Message
      title="This didn't load"
      action={
        <button type="button" className="btn btn-primary" onClick={() => onRetry()}>
          Try again
        </button>
      }
    >
      {error.message}
    </Message>
  );
}
