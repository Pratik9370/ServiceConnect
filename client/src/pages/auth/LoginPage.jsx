import { useState } from "react";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { FormField } from "../../components/common/FormField";
import { ErrorMessage } from "../../components/common/Feedback";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";

const getRolePath = (role) => {
  if (role === "admin") return "/admin/dashboard";
  if (role === "provider") return "/provider/dashboard";
  return "/";
};

export const LoginPage = () => {
  const { login } = useAuth();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(values);
      navigate(location.state?.from?.pathname || getRolePath(user.role), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell grid min-h-[70vh] place-items-center py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-leaf text-forest"><LockKeyhole size={21} /></div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-forest">Welcome back</p>
        <h1 className="mt-2 text-3xl font-extrabold text-ink">Log in to your account</h1>
        <p className="mt-2 text-sm text-slate-500">Continue discovering or managing your local services.</p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <FormField label="Email address" name="email" type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} />
          <FormField label="Password" name="password" type="password" autoComplete="current-password" required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} />
          <button disabled={submitting} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white disabled:opacity-60">
            {submitting ? "Logging in..." : "Log in"} {!submitting && <ArrowRight size={16} />}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">New to ServiceConnect? <Link to="/register" className="font-semibold text-forest">Create an account</Link></p>
      </section>
    </main>
  );
};
