
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import FormField from "./FormField";
import RegistrationFields from "./RegistrationFields";

export default function AuthForm({
  form,
  update,
  submit,
  isRegister,
  loading,
  compounds,
  lookupsLoading,
  today,
}) {
  return (
    <form onSubmit={submit} className="space-y-5">
      {isRegister && (
        <RegistrationFields
          form={form}
          update={update}
          compounds={compounds}
          today={today}
          lookupsLoading={lookupsLoading}
        />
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
  );
}
