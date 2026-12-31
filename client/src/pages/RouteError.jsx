/** Last resort: a page crashed, or its code failed to load after a new release. */
export function RouteError() {
  return (
    <main className="shell grid min-h-dvh place-content-center justify-items-center text-center">
      <title>Something went wrong | SportNest</title>
      <h1 className="heading">Something went wrong</h1>
      <p className="mt-3 text-lg text-muted">Reloading the page usually fixes it.</p>
      <button
        type="button"
        className="btn btn-primary mt-7"
        onClick={() => window.location.reload()}
      >
        Reload page
      </button>
    </main>
  );
}
