import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";
import { userApi, getErrorMessage, unwrapData } from "../api.js";

const inputClass =
  "mt-2 box-border w-full min-w-0 max-w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-600 focus:ring-2 focus:ring-red-100";

function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  placeholder,
  required = false,
  autoComplete,
  min,
  max,
  options,
  minLength,
}) {
  const sharedProps = {
    id: name,
    name,
    value,
    onChange,
    required,
    autoComplete,
    minLength,
    className: inputClass,
  };

  return (
    <div className="min-w-0">
      <label
        htmlFor={name}
        className="block text-sm font-semibold text-slate-700"
      >
        {label}
        {required && <span className="ml-1 text-red-600">*</span>}
      </label>

      {options ? (
        <select {...sharedProps}>
          <option value="">Select an option</option>
          {options.map((option) => {
            const item =
              typeof option === "string"
                ? { value: option, label: option }
                : option;

            return (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            );
          })}
        </select>
      ) : (
        <input
          {...sharedProps}
          type={type}
          placeholder={placeholder}
          min={min}
          max={max}
        />
      )}
    </div>
  );
}

export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";

  const { login, register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const passwordResetSuccess = location.state?.passwordResetSuccess;

  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    surname: "",
    dateOfBirth: "",
    employmentStatus: "",
    email: "",
    password: "",
    confirmPassword: "",
    indigeneStatus: "",
    compound: "",
  });

  const [lookups, setLookups] = useState({ compounds: [] });
  const [lookupsLoading, setLookupsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!isRegister) return;

    let cancelled = false;

    async function loadLookups() {
      setLookupsLoading(true);

      try {
        const response = await userApi.lookups();
        const data = unwrapData(response) || {};

        if (!cancelled) {
          setLookups({
            compounds: data.compounds || data.lookups?.compounds || [],
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            getErrorMessage(
              err,
              "We couldn't load the family and compound list. Please try again.",
            ),
          );
        }
      } finally {
        if (!cancelled) setLookupsLoading(false);
      }
    }

    loadLookups();

    return () => {
      cancelled = true;
    };
  }, [isRegister]);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function update(event) {
    const { name, value } = event.target;

    setForm((current) => {
      if (name === "indigeneStatus") {
        return {
          ...current,
          indigeneStatus: value,
          surname: value === "indigene" ? current.surname : "",
          compound: "",
        };
      }

      if (name === "surname" && current.indigeneStatus === "indigene") {
        return { ...current, surname: value, compound: value };
      }

      return { ...current, [name]: value };
    });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (isRegister) {
      if (!form.indigeneStatus) {
        setError("Please indicate whether you are an indigene of Bonny.");
        return;
      }

      if (!form.surname.trim()) {
        setError(
          form.indigeneStatus === "indigene"
            ? "Please select your compound as your surname."
            : "Please enter your surname.",
        );
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Your passwords do not match.");
        return;
      }

      if (form.password.length < 10) {
        setError("Your password must contain at least 10 characters.");
        return;
      }

      if (form.indigeneStatus === "indigene" && !form.compound) {
        setError("Please select your family or compound.");
        return;
      }

      if (!form.dateOfBirth) {
        setError("Please enter your date of birth.");
        return;
      }

      if (new Date(form.dateOfBirth) >= new Date()) {
        setError("Please enter a valid date of birth.");
        return;
      }
    }

    setLoading(true);

    try {
      if (isRegister) {
        const payload = {
          firstName: form.firstName.trim(),
          middleName: form.middleName.trim(),
          surname: form.surname.trim(),
          dateOfBirth: form.dateOfBirth,
          employmentStatus: form.employmentStatus,
          email: form.email.trim().toLowerCase(),
          password: form.password,
          indigeneStatus: form.indigeneStatus,
          ...(form.indigeneStatus === "indigene"
            ? { compound: form.compound }
            : {}),
        };

        const result = await register(payload);

        if (!result.ok) {
          setError(result.message || "Unable to create your account.");
        } else {
          setSuccess(
            "Your account has been created. Check your email for the verification link before signing in.",
          );
        }
      } else {
        const result = await login({
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });

        if (result.ok) {
          navigate(location.state?.from || "/dashboard", {
            replace: true,
          });
        } else {
          setError(result.message || "Unable to sign in.");
        }
      }
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          isRegister ? "Unable to create your account." : "Unable to sign in.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  const compounds = (lookups.compounds || [])
    .map((item) => (typeof item === "string" ? item : item.name))
    .filter(Boolean);

  const today = new Date().toISOString().split("T")[0];

  return (
    <main className="min-h-screen bg-white text-slate-900">
      <header className="mx-auto flex w-full max-w-7xl items-center px-5 py-5 sm:px-8 lg:px-10">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-700 text-white">
            <ShieldCheck size={24} />
          </span>

          <span>
            <span className="block text-lg font-bold tracking-tight">
              Bonny <span className="text-red-700">Verify</span>
            </span>
            <span className="block text-xs text-slate-500">
              Community. Opportunity. Heritage.
            </span>
          </span>
        </Link>
      </header>

      <div className="mx-auto grid min-h-[calc(100vh-85px)] w-full max-w-7xl grid-cols-1 lg:grid-cols-2">
        <section className="relative hidden overflow-hidden rounded-3xl bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
          <Link
            to="/"
            className="inline-flex w-fit items-center gap-2 text-sm text-slate-300 transition hover:text-white"
          >
            <ArrowLeft size={17} />
            Back to home
          </Link>

          <div className="max-w-lg">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold tracking-wider text-red-300">
              <ShieldCheck size={16} />
              YOUR COMMUNITY, CONNECTED
            </div>

            <h1 className="text-4xl font-bold leading-tight xl:text-5xl">
              {isRegister
                ? "Your next chapter starts here."
                : "Welcome back to Bonny."}
            </h1>

            <p className="mt-6 text-base leading-8 text-slate-300">
              {isRegister
                ? "Create your account to discover work, access opportunities and help preserve our shared heritage."
                : "Sign in to continue exploring jobs, community opportunities and our Ibani heritage."}
            </p>
          </div>

          <div className="flex items-center gap-4 border-t border-white/10 pt-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-700">
              <ShieldCheck size={22} />
            </span>

            <div>
              <p className="font-semibold">One place to move forward</p>
              <p className="mt-1 text-sm text-slate-400">
                Jobs · Opportunities · Language & History
              </p>
            </div>
          </div>
        </section>

        <section className="flex items-start justify-center px-5 py-8 sm:px-8 sm:py-12 lg:items-center lg:px-12">
          <div className="w-full max-w-xl">
            <Link
              to="/"
              className="mb-8 inline-flex items-center gap-2 text-sm text-slate-600 hover:text-red-700 lg:hidden"
            >
              <ArrowLeft size={17} />
              Back to home
            </Link>

            <div className="mb-8">
              <p className="text-xs font-bold tracking-[0.2em] text-red-700">
                {isRegister ? "GET STARTED" : "GOOD TO SEE YOU"}
              </p>

              <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
                {isRegister ? "Create your account" : "Sign in to your account"}
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {isRegister
                  ? "Enter your details to join the Bonny Verify community."
                  : "Enter your email and password to continue."}
              </p>
            </div>

            {passwordResetSuccess && !isRegister && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm leading-6 text-green-800"
              >
                {passwordResetSuccess}
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                {error}
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-4 text-sm leading-6 text-green-800"
              >
                <p className="font-semibold">Registration submitted</p>
                <p className="mt-1">{success}</p>
                <p className="mt-3">
                  Once you've verified your email, you can{" "}
                  <Link
                    to="/login"
                    className="font-semibold underline underline-offset-2"
                  >
                    sign in here
                  </Link>
                  .
                </p>
              </div>
            )}

            {!success && (
              <form onSubmit={submit} className="space-y-5">
                {isRegister && (
                  <>
                    <FormField
                      label="Are you an indigene of Bonny?"
                      name="indigeneStatus"
                      value={form.indigeneStatus}
                      onChange={update}
                      options={[
                        { value: "indigene", label: "Yes, I am an indigene" },
                        {
                          value: "non_indigene",
                          label: "No, I am not an indigene",
                        },
                      ]}
                      required
                    />

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <FormField
                        label="First name"
                        name="firstName"
                        value={form.firstName}
                        onChange={update}
                        placeholder="First name"
                        autoComplete="given-name"
                        required
                      />

                      <FormField
                        label="Middle name (optional)"
                        name="middleName"
                        value={form.middleName}
                        onChange={update}
                        placeholder="Middle name"
                        autoComplete="additional-name"
                      />

                      <FormField
                        label="Surname"
                        name="surname"
                        value={form.surname}
                        onChange={update}
                        placeholder={
                          form.indigeneStatus === "indigene"
                            ? "Select your compound"
                            : "Surname"
                        }
                        autoComplete="family-name"
                        options={
                          form.indigeneStatus === "indigene"
                            ? compounds
                            : undefined
                        }
                        required
                      />

                      <FormField
                        label="Date of birth"
                        name="dateOfBirth"
                        type="date"
                        value={form.dateOfBirth}
                        onChange={update}
                        max={today}
                        required
                      />
                    </div>

                    <FormField
                      label="Employment status"
                      name="employmentStatus"
                      value={form.employmentStatus}
                      onChange={update}
                      options={[
                        { value: "employed", label: "Employed" },
                        { value: "not_employed", label: "Not employed" },
                      ]}
                      required
                    />

                    {isRegister && lookupsLoading && (
                      <p className="text-xs text-slate-500">
                        Loading family and compound options...
                      </p>
                    )}

                    {isRegister &&
                      form.indigeneStatus === "indigene" &&
                      !lookupsLoading &&
                      compounds.length === 0 && (
                        <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                          The family and compound list could not be loaded.
                          Please check your backend lookup data before
                          registering as an indigene.
                        </p>
                      )}
                  </>
                )}

                <FormField
                  label="Email address"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={update}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />

                <FormField
                  label="Password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={update}
                  placeholder={
                    isRegister
                      ? "At least 10 characters"
                      : "Enter your password"
                  }
                  autoComplete={
                    isRegister ? "new-password" : "current-password"
                  }
                  minLength={isRegister ? 10 : undefined}
                  required
                />

                {!isRegister && (
                  <div className="flex justify-end">
                    <Link
                      to="/forgot-password"
                      className="text-sm font-semibold text-red-700 transition hover:text-red-800"
                    >
                      Forgot password?
                    </Link>
                  </div>
                )}

                {isRegister && (
                  <FormField
                    label="Confirm password"
                    name="confirmPassword"
                    type="password"
                    value={form.confirmPassword}
                    onChange={update}
                    placeholder="Enter your password again"
                    autoComplete="new-password"
                    required
                  />
                )}

                <button
                  type="submit"
                  disabled={
                    loading ||
                    (isRegister &&
                      form.indigeneStatus === "indigene" &&
                      (lookupsLoading || compounds.length === 0))
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-700 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-red-800 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading
                    ? "Please wait..."
                    : isRegister
                      ? "Create account"
                      : "Sign in"}

                  {!loading && <ArrowRight size={18} />}
                </button>
              </form>
            )}

            <p className="mt-7 text-center text-sm text-slate-600">
              {isRegister ? "Already have an account?" : "New to Bonny Verify?"}{" "}
              <Link
                to={isRegister ? "/login" : "/register"}
                className="font-semibold text-red-700 hover:text-red-800"
              >
                {isRegister ? "Sign in" : "Create an account"}
              </Link>
            </p>

            <p className="mt-5 text-center text-xs leading-5 text-slate-400">
              By continuing, you agree to use Bonny Verify responsibly and
              respectfully.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
