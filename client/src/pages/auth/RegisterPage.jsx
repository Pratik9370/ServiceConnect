import { useState } from "react";
import { ArrowRight, UserRoundPlus } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { FormField } from "../../components/common/FormField";
import { ErrorMessage } from "../../components/common/Feedback";
import { useAuth } from "../../context/AuthContext";
import { getErrorMessage } from "../../services/api";

const getRolePath = (role) => role === "provider" ? "/provider/dashboard" : "/";

export const RegisterPage = () => {
  const { register } = useAuth();
  const [values, setValues] = useState({ name: "", email: "", password: "", role: "user" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    if (values.password.length < 12 || new TextEncoder().encode(values.password).length > 72) {
      setError("Password must be at least 12 characters and no more than 72 UTF-8 bytes.");
      return;
    }
    setSubmitting(true);
    try {
      const user = await register(values);
      navigate(getRolePath(user.role), { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell grid min-h-[70vh] place-items-center py-12">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-soft sm:p-9">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-leaf text-forest"><UserRoundPlus size={21} /></div>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-forest">Join ServiceConnect</p>
        <h1 className="mt-2 text-3xl font-extrabold text-ink">Create your account</h1>
        <p className="mt-2 text-sm text-slate-500">Discover local help or share your professional services.</p>
        <form className="mt-7 space-y-4" onSubmit={submit}>
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <FormField label="Full name" name="name" autoComplete="name" required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} />
          <FormField label="Email address" name="email" type="email" autoComplete="email" required value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} />
          <FormField label="Password" name="password" type="password" autoComplete="new-password" minLength={12} required value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} />
          <label className="block text-sm font-medium text-slate-700" htmlFor="role">I want to
            <select id="role" className="form-input" value={values.role} onChange={(event) => setValues({ ...values, role: event.target.value })}>
              <option value="user">Find local services</option>
              <option value="provider">Offer my services</option>
            </select>
          </label>
          <button disabled={submitting} className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-4 py-3 text-sm font-bold text-white disabled:opacity-60">
            {submitting ? "Creating account..." : "Create account"} {!submitting && <ArrowRight size={16} />}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-forest">Log in</Link></p>
      </section>
    </main>
  );
};
