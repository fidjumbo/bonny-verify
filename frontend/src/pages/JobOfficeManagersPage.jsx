import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserPlus,
  Users,
  UserRoundX,
  RefreshCw,
  ShieldCheck,
   ArrowUpRight,
} from "lucide-react";

import {
  jobOfficeManagerApi,
  getErrorMessage,
  unwrapData,
} from "../api.js";

const initialForm = {
  firstName: "",
  surname: "",
  email: "",
  phone: "",
  dateOfBirth: "",
  password: "",
};

function getManagers(response) {
  const data = unwrapData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.subManagers)) return data.subManagers;
  if (Array.isArray(data?.managers)) return data.managers;

  return [];
}

function formatDate(value) {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function JobOfficeManagersPage() {
  const navigate = useNavigate();
  const [managers, setManagers] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [deactivatingId, setDeactivatingId] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadManagers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await jobOfficeManagerApi.listSubManagers();
      setManagers(getManagers(response));
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to load sub-managers. Please try again.")
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadManagers();
  }, [loadManagers]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  async function handleCreate(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setCreating(true);

    try {
      await jobOfficeManagerApi.createSubManager(form);

      setForm(initialForm);
      setMessage("Sub-manager account created successfully.");
      await loadManagers();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to create the sub-manager account.")
      );
    } finally {
      setCreating(false);
    }
  }

  async function handleDeactivate(manager) {
    const managerId = manager?._id || manager?.id;

    if (!managerId) {
      setError("This manager record has no valid ID.");
      return;
    }

    const name =
      [manager.firstName, manager.surname].filter(Boolean).join(" ") ||
      manager.email ||
      "this sub-manager";

    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setDeactivatingId(managerId);

    try {
      await jobOfficeManagerApi.deactivateSubManager(managerId);

      setMessage(`${name} has been deactivated.`);
      await loadManagers();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to deactivate this sub-manager.")
      );
    } finally {
      setDeactivatingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 p-2 sm:p-6 lg:p-8">
      {/* Page heading */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-red-600">
            <ShieldCheck size={17} />
            Chairman access
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Job Office Managers
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Create and manage sub-manager accounts for the Bonny Verify Job
            Office.
          </p>
        </div>

       <div className="flex flex-wrap items-center gap-3">
  <button
    type="button"
    onClick={() => navigate("/job-office")}
    className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white transition hover:bg-red-700"
  >
    <ArrowUpRight size={17} />
    Open Job Office
  </button>

  <button
    type="button"
    onClick={loadManagers}
    disabled={loading}
    className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
  >
    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
    Refresh
  </button>
</div>
      </div>

      {/* Feedback */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
        >
          {message}
        </div>
      )}

      {/* Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Users size={23} />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-500">
              Sub-managers
            </p>
            <p className="text-2xl font-extrabold text-slate-900">
              {loading ? "…" : managers.length}
            </p>
          </div>
        </div>
      </div>

      {/* Create sub-manager */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <UserPlus size={20} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Create sub-manager
            </h2>
            <p className="text-sm text-slate-500">
              Add a new account for the Job Office team.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="firstName"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                First name
              </label>
              <input
                id="firstName"
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                required
                autoComplete="given-name"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                placeholder="First name"
              />
            </div>

            <div>
              <label
                htmlFor="surname"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Surname
              </label>
              <input
                id="surname"
                name="surname"
                value={form.surname}
                onChange={handleChange}
                required
                autoComplete="family-name"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                placeholder="Surname"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                required
                autoComplete="email"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                placeholder="name@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="phone"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Phone number
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                required
                autoComplete="tel"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                placeholder="Phone number"
              />
            </div>

            <div>
              <label
                htmlFor="dateOfBirth"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Date of birth
              </label>
              <input
                id="dateOfBirth"
                name="dateOfBirth"
                type="date"
                value={form.dateOfBirth}
                onChange={handleChange}
                required
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-sm font-semibold text-slate-700"
              >
                Temporary password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                required
                minLength={12}
                autoComplete="new-password"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                placeholder="At least 12 characters"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
            <p className="text-xs leading-5 text-slate-500">
              The password must contain at least 12 characters.
            </p>

            <button
              type="submit"
              disabled={creating}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <UserPlus size={17} />
              {creating ? "Creating account..." : "Create sub-manager"}
            </button>
          </div>
        </form>
      </section>

      {/* Sub-manager list */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Sub-manager accounts
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Accounts currently registered under the Job Office.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">
            Loading sub-managers...
          </div>
        ) : managers.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <Users size={30} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              No sub-managers found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Create the first sub-manager account using the form above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {managers.map((manager) => {
              const managerId = manager._id || manager.id;
              const fullName =
                [manager.firstName, manager.surname]
                  .filter(Boolean)
                  .join(" ") || "Unnamed manager";

              const isActive = manager.status === "active";

              return (
                <div
                  key={managerId}
                  className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
                      {manager.firstName?.charAt(0)?.toUpperCase() || "M"}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {fullName}
                      </p>

                      <p className="mt-0.5 break-all text-sm text-slate-500">
                        {manager.email}
                      </p>

                      {manager.phone && (
                        <p className="mt-0.5 text-xs text-slate-500">
                          {manager.phone}
                        </p>
                      )}

                      <p className="mt-1 text-xs text-slate-400">
                        Created {formatDate(manager.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <span
                      className={[
                        "rounded-full px-2.5 py-1 text-xs font-semibold",
                        isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600",
                      ].join(" ")}
                    >
                      {manager.status || "Unknown"}
                    </span>

                    {isActive && (
                      <button
                        type="button"
                        onClick={() => handleDeactivate(manager)}
                        disabled={deactivatingId === managerId}
                        className="inline-flex min-h-9 items-center gap-2 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <UserRoundX size={15} />
                        {deactivatingId === managerId
                          ? "Deactivating..."
                          : "Deactivate"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}