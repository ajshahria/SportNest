import { createContext, use, useEffect, useState } from "react";
import { dropToken, renewToken } from "../lib/api.js";
import { authClient } from "../lib/auth-client.js";
import { PRIVATE, queryClient } from "../lib/query-client.js";

const AuthContext = createContext(null);

export const useAuth = () => use(AuthContext);

export function AuthProvider({ children }) {
  const { data, isPending, error, refetch } = authClient.useSession();
  const user = data?.user ?? null;
  const userId = user?.id;
  const [tokenFor, setTokenFor] = useState(null);

  // One place covers password login, the return from Google, and page reloads:
  // whenever a user appears, fetch their API token before private pages load.
  useEffect(() => {
    if (!userId) return;
    let stale = false;
    renewToken()
      .catch(() => {}) // Page requests will renew again and report any problem.
      .then(() => {
        if (!stale) setTokenFor(userId);
      });
    return () => {
      stale = true;
      queryClient.removeQueries({ queryKey: [PRIVATE] });
    };
  }, [userId]);

  async function logOut() {
    await dropToken();
    const result = await authClient.signOut();
    if (result.error) throw new Error("Couldn't log you out. Try again.");
    setTokenFor(null);
  }

  const value = {
    user,
    isLoading: isPending || (Boolean(userId) && tokenFor !== userId),
    error: user ? null : error,
    retry: refetch,
    logOut,
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
