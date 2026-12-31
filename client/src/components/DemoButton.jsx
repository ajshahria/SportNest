import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "./AuthProvider.jsx";

/** Creates a demo account and logs in to it. `onStarted` runs once that has worked. */
export function DemoButton({ className, onStarted }) {
  const { startDemo } = useAuth();
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    try {
      await startDemo();
      onStarted?.();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" onClick={handleClick} disabled={busy} className={`btn ${className}`}>
      {busy ? "Setting up your demo…" : "Try the demo"}
    </button>
  );
}
