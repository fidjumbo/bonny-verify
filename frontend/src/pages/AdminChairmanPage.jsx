
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Mail,
  LockKeyhole,
  ShieldCheck,
  Eye,
  EyeOff,
  Save,
  UserRound,
} from "lucide-react";
import {
  adminApi,
  unwrapData,
  getErrorMessage,
} from "../api.js";
import PageHeader from "../components/PageHeader.jsx";

export default function AdminChairmanPage() {
  const queryClient = useQueryClient();

  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const chairmanQuery = useQuery({
    queryKey: ["admin-chairman"],
    queryFn: async () => unwrapData(await adminApi.chairman()),
  });

  const chairman = chairmanQuery.data;

  const updateMutation = useMutation({
    mutationFn: (payload) => adminApi.updateChairman(payload),
    onSuccess: async (response) => {
      setMessage(
        response.data?.message || "Chairman account updated successfully."
      );
      setError("");
      setNewPassword("");
      await queryClient.invalidateQueries({
        queryKey: ["admin-chairman"],
      });
    },
    onError: (err) => {
      setError(getErrorMessage(err));
      setMessage("");
    },
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!chairman) return;

    const payload = {};

    if (email.trim() && email.trim().toLowerCase() !== chairman.email) {
      payload.email = email.trim();
    }

    if (newPassword) {
      if (newPassword.length < 10) {
        setError("The new password must contain at least 10 characters.");
        return;
      }

      payload.newPassword = newPassword;
    }

    if (Object.keys(payload).length === 0) {
      setError("You have not made any changes.");
      return;
    }

    updateMutation.mutate(payload);
  }

  return (
    <div className="page-stack space-y-6 p-2">
      <PageHeader
        eyebrow="ADMINISTRATION"
        title="Chairman Account"
        description="Manage the Job Office Chairman's login credentials."
      />

      {chairmanQuery.isLoading ? (
        <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-6">
          <div className="h-5 w-40 rounded bg-slate-200" />
          <div className="mt-4 h-12 rounded-xl bg-slate-100" />
        </div>
      ) : chairmanQuery.isError ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {getErrorMessage(
            chairmanQuery.error,
            "Unable to load the Chairman's account."
          )}
        </div>
      ) : !chairman ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          No Job Office Chairman account was found.
        </div>
      ) : (
        <>
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <UserRound size={23} />
              </div>

              <div className="min-w-0">
                <h2 className="font-semibold text-slate-900">
                  {chairman.firstName} {chairman.surname}
                </h2>
                <p className="mt-1 break-all text-sm text-slate-500">
                  {chairman.email}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-700">
                    {chairman.jobOfficePosition || "Chairman"}
                  </span>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium capitalize text-emerald-700">
                    {chairman.status}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <ShieldCheck size={22} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900">
                  Update login credentials
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Leave a field empty if you don't want to change it.
                </p>
              </div>
            </div>

            {error && (
              <div role="alert" className="mb-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div role="status" className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-700">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  New email address
                </span>
                <div className="relative">
                  <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder={chairman.email}
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-2 block text-sm font-medium text-slate-700">
                  New password
                </span>
                <div className="relative">
                  <LockKeyhole size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    minLength={10}
                    maxLength={128}
                    placeholder="Enter a new password"
                    className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-12 text-sm outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <span className="mt-1 block text-xs text-slate-400">
                  Minimum 10 characters.
                </span>
              </label>

              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Save size={17} />
                {updateMutation.isPending ? "Saving changes..." : "Save changes"}
              </button>
            </form>
          </section>
        </>
      )}
    </div>
  );
}
