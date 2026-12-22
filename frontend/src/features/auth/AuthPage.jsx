import { useLocation, Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { z } from "zod";
import { toast } from "sonner";
import { useForm } from "../../hooks/useForm";
import { Field, Form } from "../../components/ui/Controls";
import { register, login } from "./authApi";
import { identified, logout } from "./authSlice";
import { setSession } from "../../api/axios";
export function Component() {
  const location = useLocation();
  return (
    <AuthForm
      key={location.pathname}
      signup={location.pathname === "/register"}
    />
  );
}
function AuthForm({ signup }) {
  const navigate = useNavigate(),
    dispatch = useDispatch(),
    location = useLocation();
  const schema = z.object({
    ...(signup ? { name: z.string().trim().min(2).max(100) } : {}),
    email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
    password: z
      .string()
      .min(signup ? 15 : 1)
      .max(128),
  });
  const form = useForm(
    schema,
    { name: "", email: location.state?.email || "", password: "" },
    async (body) => {
      if (signup) {
        await register(body);
        toast.success("Account created. Sign in to continue.");
        navigate("/login", { state: { email: body.email } });
        return;
      }
      const { data } = await login(body);
      setSession(data.accessToken, () => {
        dispatch(logout());
        toast.error("Session expired. Please sign in again.");
      });
      dispatch(identified(data.user));
      const from = location.state?.from;
      navigate(
        typeof from === "string" && /^\/(?![\\/])/.test(from) ? from : "/",
        { replace: true },
      );
    },
  );
  return (
    <div className="w-full max-w-sm">
      <h1>{signup ? "Create account" : "Welcome back"}</h1>
      <p className="mt-2 mb-8 text-slate-500">
        {signup
          ? "Register as a customer to start ordering."
          : "Sign in to your OrderHub workspace."}
      </p>
      <Form form={form} label={signup ? "Create account" : "Sign in"}>
        {signup && (
          <Field
            required
            label="Full name"
            autoComplete="name"
            {...form.field("name")}
          />
        )}
        <Field
          label="Email address"
          type="email"
          autoComplete="email"
          required
          {...form.field("email")}
        />
        <Field
          label="Password"
          placeholder={signup ? "At least 15 characters" : ""}
          type="password"
          autoComplete={signup ? "new-password" : "current-password"}
          required
          {...form.field("password")}
        />
      </Form>
      <p className="mt-6 text-sm text-center">
        {signup ? "Already registered?" : "New to OrderHub?"}{" "}
        <Link className="accent" to={signup ? "/login" : "/register"}>
          {signup ? "Sign in" : "Create account"}
        </Link>
      </p>
    </div>
  );
}
