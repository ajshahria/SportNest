import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "../lib/auth-client.js";

export function GoogleButton({ redirect }) {
  const [busy, setBusy] = useState(false);

  async function handleClick() {
    setBusy(true);
    const { origin } = window.location;
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL: origin + redirect,
      errorCallbackURL: `${origin}/login`,
    });
    if (!error) return; // The browser is on its way to Google.
    setBusy(false);
    toast.error(
      error.code === "PROVIDER_NOT_FOUND"
        ? "Google login isn't set up on this server yet. Use your email instead."
        : "Couldn't reach Google. Try again.",
    );
  }

  return (
    <button type="button" onClick={handleClick} disabled={busy} className="btn btn-outline w-full">
      <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M22.6 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z"
        />
        <path
          fill="#34A853"
          d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7a6.7 6.7 0 0 1-10-3.5H2v2.8A11 11 0 0 0 12 23z"
        />
        <path fill="#FBBC05" d="M5.7 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2a11 11 0 0 0 0 9.9z" />
        <path
          fill="#EA4335"
          d="M12 5.4c1.6 0 3.1.6 4.2 1.6l3.2-3.1A11 11 0 0 0 2 7.1l3.7 2.8A6.6 6.6 0 0 1 12 5.4z"
        />
      </svg>
      Continue with Google
    </button>
  );
}
