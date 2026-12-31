import { Navigate, Outlet, useLocation } from "react-router";
import { loginPath } from "../lib/redirect.js";
import { useAuth } from "./AuthProvider.jsx";
import { LoadError } from "./Message.jsx";
import { Spinner } from "./Spinner.jsx";

export function PrivateRoute() {
  const { user, isLoading, error, retry } = useAuth();
  const location = useLocation();

  // Wait for the session on a reload instead of sending people to the login page.
  if (isLoading) return <Spinner />;
  if (user) return <Outlet />;
  if (error) {
    return (
      <div className="shell py-14">
        <LoadError
          error={new Error("We couldn't check your login. The server may be waking up.")}
          onRetry={retry}
        />
      </div>
    );
  }
  return <Navigate to={loginPath(location)} replace />;
}
