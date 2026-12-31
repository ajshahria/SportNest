import { useAuth } from "./AuthProvider.jsx";

const formatEnd = (date) =>
  new Date(date).toLocaleString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

/** Shown on every page while someone uses a demo account. */
export function DemoBanner() {
  const { user, isDemo } = useAuth();
  if (!isDemo) return null;
  return (
    <aside aria-label="Demo account" className="border-b border-line bg-panel">
      <p className="shell py-2.5 text-sm">
        <strong className="mr-2 rounded-sm bg-flag px-2 py-0.5 text-white">Demo</strong>
        Only you can see this account and its sample data. All of it is deleted on{" "}
        {formatEnd(user.demo_expires_at)}, and you can't log back in after logging out.
      </p>
    </aside>
  );
}
