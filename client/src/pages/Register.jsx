import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { useAuth } from "../components/AuthProvider.jsx";
import { AuthShell } from "../components/AuthShell.jsx";
import { Field } from "../components/Field.jsx";
import { authClient } from "../lib/auth-client.js";
import { DEMO_START, safeRedirect } from "../lib/redirect.js";
import { isWebAddress } from "../lib/validate.js";

const passwordRules = {
  required: "Choose a password.",
  minLength: { value: 6, message: "Use at least 6 characters." },
  validate: {
    uppercase: (value) => /[A-Z]/.test(value) || "Add an uppercase letter.",
    lowercase: (value) => /[a-z]/.test(value) || "Add a lowercase letter.",
  },
};

export default function Register() {
  const { user, isDemo } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = safeRedirect(searchParams);
  const loginLink = { pathname: "/login", search: searchParams.toString() };
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit({ name, email, image, password }) {
    const { error } = await authClient.signUp.email({
      name,
      email,
      password,
      image: image || undefined,
    });
    if (error) {
      toast.error(error.message || "Couldn't create your account. Try again.");
      return;
    }
    toast.success("Account created. Log in to continue.");
    navigate(loginLink);
  }

  if (user) return <Navigate to={isDemo ? DEMO_START : redirect} replace />;

  return (
    <AuthShell
      title="Create your account"
      intro="One account to book courts and to list your own."
      sport="Badminton"
      redirect={redirect}
      footer={
        <>
          Already have an account?{" "}
          <Link to={loginLink} className="font-semibold text-flag-text underline">
            Login
          </Link>
        </>
      }
    >
      <title>Register | SportNest</title>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
        <Field label="Name" error={errors.name}>
          {(props) => (
            <input
              autoComplete="name"
              {...props}
              {...register("name", {
                validate: (value) => value.trim() !== "" || "Enter your name.",
              })}
            />
          )}
        </Field>
        <Field label="Email" error={errors.email}>
          {(props) => (
            <input
              type="email"
              autoComplete="email"
              {...props}
              {...register("email", {
                required: "Enter your email.",
                pattern: { value: /^\S+@\S+\.\S+$/, message: "Enter a full email address." },
              })}
            />
          )}
        </Field>
        <Field
          label="Photo URL (optional)"
          error={errors.image}
          hint="A link to a picture of you. It shows in the menu."
        >
          {(props) => (
            <input
              type="url"
              placeholder="https://"
              {...props}
              {...register("image", {
                validate: (value) =>
                  !value || isWebAddress(value) || "Enter a link that starts with https://",
              })}
            />
          )}
        </Field>
        <Field
          label="Password"
          error={errors.password}
          hint="At least 6 characters, with an uppercase and a lowercase letter."
        >
          {(props) => (
            <input
              type="password"
              autoComplete="new-password"
              {...props}
              {...register("password", passwordRules)}
            />
          )}
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn btn-primary">
          {isSubmitting ? "Creating account…" : "Register"}
        </button>
      </form>
    </AuthShell>
  );
}
