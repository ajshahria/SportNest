/** A ball going round the centre circle. */
export function Spinner({ label = "Loading", className = "min-h-[50vh]" }) {
  return (
    <div role="status" className={`grid place-items-center ${className}`}>
      <div className="grid justify-items-center gap-4">
        <svg viewBox="0 0 48 48" className="size-14 motion-safe:animate-spin" aria-hidden="true">
          <circle cx="24" cy="24" r="17" fill="none" stroke="var(--line)" strokeWidth="3" />
          <circle cx="24" cy="24" r="2" fill="var(--line)" />
          <circle cx="24" cy="7" r="5.5" fill="var(--flag)" />
        </svg>
        <p className="text-sm font-medium text-muted">{label}</p>
      </div>
    </div>
  );
}
