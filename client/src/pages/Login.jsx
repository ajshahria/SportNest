import { useForm } from "react-hook-form";
import { Link, Navigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useAuth } from "../components/AuthProvider.jsx";
import { AuthShell } from "../components/AuthShell.jsx";
import { Field } from "../components/Field.jsx";
import { authClient } from "../lib/auth-client.js";
import { DEMO_START, safeRedirect } from "../lib/redirect.js";

export default function Login() {
  const { user, isDemo } = useAuth();
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(credentials) {
    const { error } = await authClient.signIn.email(credentials);
    if (!error) {
      toast.success("You're logged in.");
    } else if (error.status === 401) {
      toast.error("That email and password don't match. Check both and try again.");
    } else {
      toast.error(error.message || "Couldn't log you in. Try again.");
    }
  }

  // Runs once the session arrives, and for people who are already logged in.
  if (user) return <Navigate to={isDemo ? DEMO_START : redirect} replace />;

  return (
    <AuthShell
      title="Log in"
      intro="Pick up your bookings and facilities where you left them."
      sport="Tennis"
      redirect={redirect}
      footer={
        <>
          New to SportNest?{" "}
          <Link
            to={{ pathname: "/register", search: searchParams.toString() }}
            className="font-semibold text-flag-text underline"
          >
            Register
          </Link>
        </>
      }
    >
      <title>Login | SportNest</title>
      {searchParams.has("error") && (
        <p role="alert" className="mb-5 rounded border border-flag px-4 py-3">
          Google login didn't go through. Try again, or use your email.
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
        <Field label="Email" error={errors.email}>
          {(props) => (
            <input
              type="email"
              autoComplete="email"
              {...props}
              {...register("email", { required: "Enter your email." })}
            />
          )}
        </Field>
        <Field label="Password" error={errors.password}>
          {(props) => (
            <input
              type="password"
              autoComplete="current-password"
              {...props}
              {...register("password", { required: "Enter your password." })}
            />
          )}
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? "Logging in…" : "Login"}
        </button>
      </form>
    </AuthShell>
  );
}
