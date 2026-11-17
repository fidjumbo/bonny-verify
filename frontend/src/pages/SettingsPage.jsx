import { useState } from "react";
import {
  KeyRound,
  LogOut,
  ShieldCheck,
  UserRound,
  Eye,
  EyeOff,
  CheckCircle2,
  LockKeyhole,
   MessageCircle, ChevronRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { authApi } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";

function PasswordField({ label, value, onChange, placeholder, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block w-full">
      <span className="mb-2 block text-sm font-medium text-slate-700">
        {label}
      </span>

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          minLength={label === "Current password" ? 1 : 10}
          maxLength={128}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
        />

        <button
          type="button"
          onClick={() => setVisible((previous) => !previous)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label={visible ? "Hide password" : "Show password"}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </label>
  );
}

export default function SettingsPage() {
  const { user, logout } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordStrength =
    newPassword.length === 0
      ? 0
      : newPassword.length < 10
        ? 1
        : /[A-Z]/.test(newPassword) &&
            /[a-z]/.test(newPassword) &&
            /\d/.test(newPassword) &&
            /[^A-Za-z0-9]/.test(newPassword)
          ? 4
          : /[A-Za-z]/.test(newPassword) && /\d/.test(newPassword)
            ? 3
            : 2;

  const strengthLabel = ["", "Too short", "Fair", "Good", "Strong"][
    passwordStrength
  ];

  async function handleChangePassword(event) {
    event.preventDefault();

    setMessage("");
    setError("");

    if (newPassword.length < 10) {
      setError("Your new password must be at least 10 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setError(
        "Your new password must be different from your current password.",
      );
      return;
    }

    try {
      setLoading(true);

      const response = await authApi.changePassword({
        currentPassword,
        newPassword,
      });

      setMessage(
        response.data?.data?.message ||
          "Password changed successfully. Please sign in again.",
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      // The backend has already invalidated the refresh session.
      // Clear the local session without making another logout request.
      localStorage.removeItem("bv_token");
      window.location.href = "/login";
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to change your password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await logout();
    window.location.href = "/";
  }

  return (
    <div className="page-stack p-2">
      <PageHeader
        eyebrow="ACCOUNT PREFERENCES"
        title="Settings"
        description="Manage your account and sign-in security."
      />

      {/* Account information */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-start gap-4 p-5 sm:p-6">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <UserRound size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-semibold text-slate-900">
                Account information
              </h3>

              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 size={13} />
                Active account
              </span>
            </div>

            <p className="mt-1 text-sm leading-6 text-slate-500">
              Your Bonny Verify account details.
            </p>

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5">
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                Email address
              </p>

              <p className="mt-1 break-all text-sm font-medium text-slate-800">
                {user?.email || "Your account"}
              </p>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-500">
              To update your name or personal information, visit My Profile.
            </p>
          </div>
        </div>
      </section>

      {/* Password and security */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <KeyRound size={22} />
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Password and security
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Protect your account by keeping your password secure.
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50/60 p-3.5">
            <ShieldCheck size={19} className="mt-0.5 shrink-0 text-red-500" />

            <p className="text-xs leading-5 text-slate-600">
              Choose a strong password with at least 10 characters. Changing
              your password will sign you out so you can sign in again securely.
            </p>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-5">
            <PasswordField
              label="Current password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              placeholder="Enter your current password"
              autoComplete="current-password"
            />

            <div>
              <PasswordField
                label="New password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                placeholder="Create a new password"
                autoComplete="new-password"
              />

              {newPassword && (
                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Password strength
                    </span>

                    <span
                      className={`text-xs font-medium ${
                        passwordStrength === 4
                          ? "text-emerald-600"
                          : passwordStrength === 1
                            ? "text-red-600"
                            : "text-slate-600"
                      }`}
                    >
                      {strengthLabel}
                    </span>
                  </div>

                  <div className="mt-2 flex gap-1.5">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className={`h-1.5 flex-1 rounded-full transition ${
                          level <= passwordStrength
                            ? passwordStrength === 4
                              ? "bg-emerald-500"
                              : passwordStrength === 1
                                ? "bg-red-400"
                                : "bg-amber-400"
                            : "bg-slate-100"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <PasswordField
              label="Confirm new password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Enter your new password again"
              autoComplete="new-password"
            />

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
              >
                {message}
              </div>
            )}

            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs leading-5 text-slate-400">
                You will need to sign in again after updating your password.
              </p>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <LockKeyhole size={16} />
                {loading ? "Updating password..." : "Change password"}
              </button>
            </div>
          </form>
        </div>
      </section>


{/* Help and support */}
<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
  <Link
    to="/support"
    className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between sm:p-6"
  >
    <div className="flex items-start gap-4">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
        <MessageCircle size={22} />
      </div>

      <div>
        <h3 className="text-base font-semibold text-slate-900">
          Help & Support
        </h3>

        <p className="mt-1 text-sm leading-6 text-slate-500">
          Contact Bonny Verify Admin, report problems and receive assistance.
        </p>
      </div>
    </div>

    <ChevronRight
      size={20}
      className="hidden shrink-0 text-slate-400 sm:block"
    />
  </Link>
</section>


      {/* Sign out */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
              <LogOut size={21} />
            </div>

            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Sign out
              </h3>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                Sign out from this device. You can sign in again at any time.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </section>
    </div>
  );
}
