import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { userApi, getErrorMessage, unwrapData } from "../api.js";
import Field from "../components/Field.jsx";
import Notice from "../components/Notice.jsx";

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", indigeneStatus: "unknown", compound: "" });
  const [lookups, setLookups] = useState({ compounds: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useState(() => {
    if (isRegister) userApi.lookups().then((response) => {
      const data = unwrapData(response) || {};
      setLookups({ compounds: data.compounds || data.lookups?.compounds || [] });
    }).catch(() => {});
  });

  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function submit(event) {
    event.preventDefault();
    setError(""); setSuccess("");
    if (isRegister && form.password !== form.confirmPassword) {
      setError("Your passwords do not match."); return;
    }
    setLoading(true);
    if (isRegister) {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        indigeneStatus: form.indigeneStatus,
        ...(form.compound ? { compound: form.compound } : {})
      };
      const result = await register(payload);
      if (result.ok) {
        if (result.requiresLogin) setSuccess("Account created. Please sign in with your new account.");
        else navigate("/dashboard", { replace: true });
      } else setError(result.message);
    } else {
      const result = await login({ email: form.email.trim().toLowerCase(), password: form.password });
      if (result.ok) navigate(location.state?.from || "/dashboard", { replace: true });
      else setError(result.message);
    }
    setLoading(false);
  }

  const compounds = (lookups.compounds || []).map((item) => typeof item === "string" ? item : item.name).filter(Boolean);
  return (
    <div className="auth-page">
      <div className="auth-brand"><Link to="/" className="brand"><span className="brand-mark"><ShieldCheck size={22} /></span><span>Bonny <b>Verify</b><small>Community. Opportunity. Heritage.</small></span></Link></div>
      <div className="auth-layout">
        <section className="auth-aside"><Link to="/" className="back-link"><ArrowLeft size={16} /> Back to home</Link><div className="auth-aside-content"><div className="hero-kicker"><ShieldCheck size={15} /> YOUR COMMUNITY, CONNECTED</div><h1>{isRegister ? "Your next chapter starts here." : "Welcome back to Bonny."}</h1><p>{isRegister ? "Create your account to discover work, access opportunities and help preserve our shared heritage." : "Sign in to continue exploring jobs, community opportunities and our Ibani heritage."}</p><div className="auth-aside-bottom"><span className="auth-check"><ShieldCheck size={18} /></span><span><b>One place to move forward</b><small>Jobs · Opportunities · Language & History</small></span></div></div></section>
        <section className="auth-form-wrap"><div className="auth-form-card"><div className="auth-mobile-brand"><span className="brand-mark"><ShieldCheck size={22} /></span><b>Bonny Verify</b></div><div className="eyebrow">{isRegister ? "GET STARTED" : "GOOD TO SEE YOU"}</div><h2>{isRegister ? "Create your account" : "Sign in to your account"}</h2><p className="auth-intro">{isRegister ? "A few details and you're ready to go." : "Enter your details below to continue."}</p>
          {error && <Notice type="error">{error}</Notice>}{success && <Notice type="success">{success}</Notice>}
          <form onSubmit={submit} className="form-stack">
            {isRegister && <Field label="Full name" name="name" value={form.name} onChange={update} placeholder="Enter your full name" autoComplete="name" required minLength={2} />}
            <Field label="Email address" type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required />
            <Field label="Password" type="password" name="password" value={form.password} onChange={update} placeholder={isRegister ? "At least 8 characters" : "Enter your password"} autoComplete={isRegister ? "new-password" : "current-password"} minLength={isRegister ? 8 : undefined} required />
            {isRegister && <>
              <Field label="Confirm password" type="password" name="confirmPassword" value={form.confirmPassword} onChange={update} placeholder="Enter password again" autoComplete="new-password" required />
              <Field label="Are you an indigene of Bonny?" as="select" name="indigeneStatus" value={form.indigeneStatus} onChange={update} options={[{ value: "unknown", label: "Prefer to specify later" }, { value: "yes", label: "Yes, I am an indigene" }, { value: "no", label: "No, I am not an indigene" }]} />
              {form.indigeneStatus === "yes" && compounds.length > 0 && <Field label="Family / compound" as="select" name="compound" value={form.compound} onChange={update} options={compounds} />}
            </>}
            <button className="btn btn-primary btn-full btn-lg" disabled={loading}>{loading ? "Please wait..." : isRegister ? "Create account" : "Sign in"} <ArrowRight size={18} /></button>
          </form>
          <p className="auth-switch">{isRegister ? "Already have an account?" : "New to Bonny Verify?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link></p>
          <p className="auth-terms">By continuing, you agree to use Bonny Verify responsibly and respectfully.</p>
        </div></section>
      </div>
    </div>
  );
}