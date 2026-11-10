
import { useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  X,
  UserCheck,
} from "lucide-react";
import { jobOfficeApi } from "../../api.js";
import Avatar from "../Avatar.jsx";

const APPLICATION_STATUSES = [
  "submitted",
  "reviewing",
  "shortlisted",
  "contacted",
  "hired",
  "rejected",
  "withdrawn",
];

const MANAGER_STATUSES = [
  "reviewing",
  "shortlisted",
  "contacted",
  "hired",
  "rejected",
];

const statusStyles = {
  submitted: "bg-blue-50 text-blue-700",
  reviewing: "bg-amber-50 text-amber-700",
  shortlisted: "bg-violet-50 text-violet-700",
  contacted: "bg-cyan-50 text-cyan-700",
  hired: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  withdrawn: "bg-slate-100 text-slate-600",
};

function getApplicantName(applicant) {
  if (!applicant) return "Unknown applicant";

  return [
    applicant.firstName,
    applicant.middleName,
    applicant.surname,
  ]
    .filter(Boolean)
    .join(" ") || "Unknown applicant";
}

function formatDate(date) {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    "Something went wrong. Please try again."
  );
}

function getApplicationsResponse(response) {
  const payload = response?.data;

  const applications = Array.isArray(payload?.data)
    ? payload.data
    : Array.isArray(payload)
      ? payload
      : [];

  const total =
    payload?.pagination?.total ??
    payload?.meta?.total ??
    payload?.total ??
    applications.length;

  const totalPages =
    payload?.pagination?.totalPages ??
    payload?.meta?.totalPages ??
    payload?.totalPages ??
    Math.max(1, Math.ceil(total / 10));

  return {
    applications,
    total,
    totalPages,
  };
}

export default function JobOfficeApplicationsSection() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [selectedCV, setSelectedCV] = useState(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [draftStatuses, setDraftStatuses] = useState({});
  const [updatingApplicationId, setUpdatingApplicationId] = useState(null);

  // Debounce search input.
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [search]);

  // Reset pagination when filters change.
  useEffect(() => {
    setPage(1);
  }, [status, debouncedSearch]);

  async function loadApplications() {
    setLoading(true);
    setError("");

    try {
      const response = await jobOfficeApi.applications({
        page,
        limit: 10,
        ...(status ? { status } : {}),
        ...(debouncedSearch ? { q: debouncedSearch } : {}),
      });

      const result = getApplicationsResponse(response);

      setApplications(result.applications);
      setTotal(result.total);
      setTotalPages(result.totalPages);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, [page, status, debouncedSearch]);

 const handleHire = async (application) => {
  const applicantName = [
    application.applicant?.firstName,
    application.applicant?.surname,
  ]
    .filter(Boolean)
    .join(" ");

  const confirmed = window.confirm(
    `Are you sure you want to hire ${applicantName || "this applicant"}?`
  );

  if (!confirmed) return;

  try {
    await jobOfficeApi.updateApplicationStatus(application._id, {
      status: "hired",
    });

    await loadApplications();

    // Refresh the Job Office employed/unemployed lists if needed.
  } catch (error) {
    console.error("Failed to hire applicant:", error);
    alert(
      error?.response?.data?.message ||
        "Could not hire this applicant. Please try again."
    );
  }
};

  function getDraftStatus(application) {
    const applicationId = application?._id;

    if (draftStatuses[applicationId] !== undefined) {
      return draftStatuses[applicationId];
    }

    return MANAGER_STATUSES.includes(application?.status)
      ? application.status
      : "";
  }

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search applicants by name, email, or phone..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
        >
          <option value="">All application statuses</option>

          {APPLICATION_STATUSES.map((item) => (
            <option key={item} value={item}>
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={loadApplications}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {successMessage}
        </div>
      )}

      {/* Application list */}
      {loading && applications.length === 0 ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Loading applications...
        </div>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center">
          <p className="font-semibold text-slate-700">
            No applications found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Applications will appear here when people apply for jobs.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
  {applications
    .filter((application) => application.status !== "hired")
    .map((application) => {
            const applicant = application.applicant;
const job = application.job;

const jobTypeNames = Array.isArray(application.jobTypes)
  ? application.jobTypes
      .map((item) =>
        typeof item === "string"
          ? item
          : item?.name || item?.label || item?.title
      )
      .filter(Boolean)
  : [];

            const currentStatus = application.status || "submitted";
           

            const isUpdating =
              updatingApplicationId === application._id;

            const isFinalStatus =
              currentStatus === "hired" ||
              currentStatus === "withdrawn";

            return (
              <article
                key={application._id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <Avatar
  user={applicant}
  size="lg"
/>

                    <div className="mt-2 space-y-1 text-sm text-slate-500">
                      {applicant?.email && (
                        <p className="break-all">{applicant.email}</p>
                      )}

                      {applicant?.phone && (
                        <p>{applicant.phone}</p>
                      )}
                    </div>

                    {application.cvUrl && (
  <button
    type="button"
    onClick={() => setSelectedCV(application.cvUrl)}
    className="mt-3 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
  >
    <Eye size={16} />
    View CV
  </button>
)}

                    <div className="mt-4">
  <p className="text-sm font-semibold text-slate-800">
    {job?.title ||
      (jobTypeNames.length > 0
        ? jobTypeNames.join(", ")
        : "Job type unavailable")}
  </p>

  {job?.company && (
    <p className="mt-1 text-sm text-slate-500">
      {job.company}
    </p>
  )}

  <p className="mt-1 text-xs text-slate-400">
    Applied {formatDate(application.createdAt)}
  </p>
</div>
                  </div>

                  <span
                    className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                      statusStyles[currentStatus] ||
                      "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {currentStatus}
                  </span>
                </div>

               <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
  {currentStatus !== "hired" ? (
    <button
      type="button"
      onClick={() => handleHire(application)}
      disabled={isUpdating}
      className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isUpdating ? "Hiring..." : "Hire Applicant"}
    </button>
  ) : (
    <span className="inline-flex items-center rounded-xl bg-green-100 px-5 py-3 text-sm font-semibold text-green-700">
      Hired
    </span>
  )}
</div>

                {isFinalStatus && (
                  <p className="mt-2 text-xs text-slate-500">
                    This application is {currentStatus} and cannot be changed here.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      <div className="flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          Showing {applications.length} of {total} applications
        </p>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            type="button"
            onClick={() => setPage((previous) => Math.max(1, previous - 1))}
            disabled={page <= 1 || loading}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <span className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </span>

          <button
            type="button"
            onClick={() =>
              setPage((previous) => Math.min(totalPages, previous + 1))
            }
            disabled={page >= totalPages || loading}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {selectedCV && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6">
    <div className="flex max-h-[95vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
      <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText size={20} className="text-red-600" />
          <h2 className="font-semibold text-gray-900">
            Applicant CV
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setSelectedCV(null)}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          aria-label="Close CV viewer"
        >
          <X size={20} />
        </button>
      </div>

      {/\.(png|jpe?g|webp|gif)$/i.test(
        selectedCV.split("?")[0]
      ) ? (
        <div className="overflow-auto p-3">
          <img
            src={selectedCV}
            alt="Applicant CV"
            className="mx-auto max-h-[75vh] w-full rounded-lg object-contain"
          />
        </div>
      ) : /\.pdf$/i.test(selectedCV.split("?")[0]) ? (
        <iframe
          src={selectedCV}
          title="Applicant CV preview"
          className="h-[75vh] w-full"
        />
      ) : (
        <div className="p-6 text-center">
          <p className="text-sm text-gray-600">
            Preview is unavailable for this file type.
          </p>

          <a
            href={selectedCV}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
          >
            <Eye size={16} />
            Open document
          </a>
        </div>
      )}

      <div className="flex justify-end border-t border-gray-200 bg-gray-50 p-3">
        <a
          href={selectedCV}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          <Eye size={16} />
          Open in new tab
        </a>
      </div>
    </div>
  </div>
)}
    </div>
  );
}
