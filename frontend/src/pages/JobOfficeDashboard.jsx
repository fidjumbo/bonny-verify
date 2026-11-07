
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserRoundCheck,
  UserRoundX,
  MessageSquareWarning,
  BriefcaseBusiness,
  ClipboardList,
  RefreshCw,
  Search,
} from "lucide-react";

import {
  jobOfficeApi,
  getErrorMessage,
  unwrapData,
} from "../api.js";

const sections = [
  {
    id: "employed",
    label: "Employed People",
    description: "View people currently employed.",
    icon: UserRoundCheck,
  },
  {
    id: "unemployed",
    label: "Unemployed People",
    description: "View people currently seeking employment.",
    icon: UserRoundX,
  },
  {
    id: "complaints",
    label: "Complaints",
    description: "Review complaints submitted to the Job Office.",
    icon: MessageSquareWarning,
  },
  {
    id: "create-job",
    label: "Create Job",
    description: "Publish a new job opportunity.",
    icon: BriefcaseBusiness,
  },
  {
    id: "applications",
    label: "Job Applications",
    description: "Review and manage job applications.",
    icon: ClipboardList,
  },
];

function getPeople(response) {
  const data = unwrapData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.people)) return data.people;

  return [];
}

function getTotal(response, people) {
  const body = response?.data;

  return (
    body?.total ??
    body?.data?.total ??
    body?.pagination?.total ??
    people.length
  );
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function JobOfficeDashboard() {
  const [activeSection, setActiveSection] = useState("employed");
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [updatingUserId, setUpdatingUserId] = useState("");
const [successMessage, setSuccessMessage] = useState("");

  const limit = 20;

const loadPeople = useCallback(async () => {
  setLoading(true);
  setError("");

  try {
    const params = {
      page,
      limit,
      q: search.trim() || undefined,
    };

    const response =
      activeSection === "employed"
        ? await jobOfficeApi.employedPeople(params)
        : await jobOfficeApi.unemployedPeople(params);

    const data = getPeople(response);

    setPeople(data);
    setTotal(getTotal(response, data));
  } catch (err) {
    setError(
      getErrorMessage(
        err,
        "Unable to load people. Please try again."
      )
    );
  } finally {
    setLoading(false);
  }
}, [activeSection, page, search]);

useEffect(() => {
  if (["employed", "unemployed"].includes(activeSection)) {
    loadPeople();
  }
}, [activeSection, loadPeople]);

  useEffect(() => {
    if (activeSection === "employed") {
      loadPeople();
    }
  }, [activeSection, loadPeople]);

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  async function handleEmploymentStatusChange(person, newStatus) {
  if (person.employmentStatus === newStatus) return;

  const personName = [
    person.firstName,
    person.middleName,
    person.surname,
  ]
    .filter(Boolean)
    .join(" ");

  const confirmed = window.confirm(
    `Change ${personName}'s employment status to ${newStatus.replace(
      "-",
      " "
    )}?`
  );

  if (!confirmed) return;

  setUpdatingUserId(person._id);
  setError("");
  setSuccessMessage("");

  try {
    await jobOfficeApi.updateEmploymentStatus(person._id, newStatus);

    setSuccessMessage(
      `${personName}'s employment status has been updated.`
    );

    await loadPeople();
  } catch (err) {
    setError(
      getErrorMessage(
        err,
        "Unable to update employment status. Please try again."
      )
    );
  } finally {
    setUpdatingUserId("");
  }
}

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <p className="text-sm font-semibold text-red-600">
          Bonny Verify
        </p>

        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Job Office
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Manage employment records, job opportunities, applications, and
          complaints.
        </p>
      </div>

      {/* Workspace navigation */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sections.map((section) => {
          const Icon = section.icon;
          const isActive = activeSection === section.id;

          return (
            <button
              key={section.id}
              type="button"
              onClick={() => setActiveSection(section.id)}
              className={[
                "flex min-h-24 items-start gap-3 rounded-2xl border p-4 text-left transition",
                isActive
                  ? "border-red-200 bg-red-50 ring-1 ring-red-100"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
              ].join(" ")}
            >
              <div
                className={[
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                  isActive
                    ? "bg-red-100 text-red-600"
                    : "bg-slate-100 text-slate-600",
                ].join(" ")}
              >
                <Icon size={20} />
              </div>

              <div>
                <p className="text-sm font-bold text-slate-900">
                  {section.label}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {section.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected section */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {sections.find((item) => item.id === activeSection)?.label}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {activeSection === "employed"
                ? `${total} people`
                : "This section is ready for its data and actions."}
            </p>
          </div>

          {["employed", "unemployed"].includes(activeSection) && (
            <button
              type="button"
              onClick={loadPeople}
              disabled={loading}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          )}
        </div>

           {["employed", "unemployed"].includes(activeSection) ? (
          <div>
            <div className="border-b border-slate-100 p-4 sm:px-6">
              <div className="relative max-w-md">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={handleSearchChange}
                  placeholder="Search name, email, or phone..."
                  className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="m-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
              >
                {error}
              </div>
            )}

            {successMessage && (
  <div
    role="status"
    className="m-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
  >
    {successMessage}
  </div>
)}

            {loading ? (
              <div className="px-5 py-12 text-center text-sm text-slate-500">
                {activeSection === "employed"
  ? "Loading employed people..."
  : "Loading unemployed people..."}
              </div>
            ) : people.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Users size={32} className="mx-auto text-slate-300" />

                <p className="mt-3 text-sm font-semibold text-slate-700">
                  {activeSection === "employed"
  ? "No employed people found"
  : "No unemployed people found"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Try changing your search or refresh the list.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Person
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Phone
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Indigene status
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Compound
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Registered
                      </th>
                      <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
  Employment status
</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {people.map((person) => (
                      <tr key={person._id || person.id}>
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-slate-900">
                            {[
                              person.firstName,
                              person.middleName,
                              person.surname,
                            ]
                              .filter(Boolean)
                              .join(" ") || "Unnamed person"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {person.email || "No email"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {person.phone || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm capitalize text-slate-600">
                          {(person.indigeneStatus || "undisclosed").replace(
                            "_",
                            " "
                          )}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {person.compound || "—"}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {formatDate(person.createdAt)}
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
  {formatDate(person.createdAt)}
</td>

{/* Employment status dropdown */}
<td className="px-5 py-4">
  <select
    value={person.employmentStatus}
    onChange={(event) =>
      handleEmploymentStatusChange(person, event.target.value)
    }
    disabled={updatingUserId === person._id}
    className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm capitalize text-slate-700 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
  >
    <option value="employed">Employed</option>
    <option value="self-employed">Self-employed</option>
    <option value="unemployed">Unemployed</option>
  </select>
</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && total > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
                <p className="text-sm text-slate-500">
                  Page {page} of {totalPages}
                </p>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => current - 1)}
                    disabled={page <= 1 || loading}
                    className="min-h-9 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={page >= totalPages || loading}
                    className="min-h-9 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <Users size={32} className="mx-auto text-slate-300" />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              {sections.find((item) => item.id === activeSection)?.label}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              We’ll connect this section next.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
