import { useEffect, useState } from "react";
import { BriefcaseBusiness, LoaderCircle, CheckCircle2,   Users,
  Trash2,
  X,
  Eye,
  Lock,
  RefreshCw, } from "lucide-react";
  import Avatar from "../Avatar.jsx";
import { userApi, jobApi } from "../../api.js";

export default function CreateJobSection() {
  const [createdJobs, setCreatedJobs] = useState([]);
const [loadingCreatedJobs, setLoadingCreatedJobs] = useState(true);
const [selectedJob, setSelectedJob] = useState(null);
const [applicants, setApplicants] = useState([]);
const [loadingApplicants, setLoadingApplicants] = useState(false);
const [actionLoading, setActionLoading] = useState("");
const [jobsError, setJobsError] = useState("");
  const [jobTypes, setJobTypes] = useState([]);
  const [loadingLookups, setLoadingLookups] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    title: "",
    company: "",
    description: "",
    location: "Bonny Island",
    jobTypes: [],
    indigeneOnly: false,
    closingAt: "",
  });

  useEffect(() => {
    async function loadJobTypes() {
      try {
        const response = await userApi.lookups();
        const data = response?.data?.data ?? response?.data;

        setJobTypes(data?.jobTypes || []);
      } catch {
        setError("Unable to load job types. Please refresh and try again.");
      } finally {
        setLoadingLookups(false);
      }
    }

    loadJobTypes();
  }, []);

async function loadCreatedJobs() {
  try {
    setLoadingCreatedJobs(true);
    setJobsError("");

    const response = await jobApi.myCreatedJobs({
      page: 1,
      limit: 100,
    });

    const data = response?.data?.data ?? response?.data;

    setCreatedJobs(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("Failed to load created jobs:", error);

    setJobsError(
      error?.response?.data?.message ||
        "Unable to load your created jobs."
    );
  } finally {
    setLoadingCreatedJobs(false);
  }
}

useEffect(() => {
  loadCreatedJobs();
}, []);

async function openApplicants(job) {
  try {
    setSelectedJob(job);
    setApplicants([]);
    setLoadingApplicants(true);
    setJobsError("");

    const response = await jobApi.applications(job._id, {
      page: 1,
      limit: 100,
    });

    const data = response?.data?.data ?? response?.data;

    setApplicants(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("Failed to load applicants:", error);

    setJobsError(
      error?.response?.data?.message ||
        "Unable to load applicants for this job."
    );
  } finally {
    setLoadingApplicants(false);
  }
}

async function handleCloseJob(jobId) {
  const confirmed = window.confirm(
    "Are you sure you want to close this job? Applicants will no longer be able to apply."
  );

  if (!confirmed) return;

  try {
    setActionLoading(`close-${jobId}`);
    setJobsError("");

    await jobApi.closeJob(jobId);

    await loadCreatedJobs();

    setSelectedJob((current) =>
      current?._id === jobId
        ? { ...current, status: "closed" }
        : current
    );
  } catch (error) {
    console.error("Failed to close job:", error);

    setJobsError(
      error?.response?.data?.message ||
        "Unable to close this job."
    );
  } finally {
    setActionLoading("");
  }
}

async function handleDeleteJob(jobId) {
  const confirmed = window.confirm(
    "Are you sure you want to delete this job? This action cannot be undone."
  );

  if (!confirmed) return;

  try {
    setActionLoading(`delete-${jobId}`);
    setJobsError("");

    await jobApi.deleteJob(jobId);

    setCreatedJobs((current) =>
      current.filter((job) => job._id !== jobId)
    );

    if (selectedJob?._id === jobId) {
      setSelectedJob(null);
      setApplicants([]);
    }
  } catch (error) {
    console.error("Failed to delete job:", error);

    setJobsError(
      error?.response?.data?.message ||
        "Unable to delete this job."
    );
  } finally {
    setActionLoading("");
  }
}  

  function handleChange(event) {
    const { name, value, checked, type } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function handleJobTypeChange(event) {
    const { value, checked } = event.target;

    setForm((previous) => ({
      ...previous,
      jobTypes: checked
        ? [...previous.jobTypes, value]
        : previous.jobTypes.filter((id) => id !== value),
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.jobTypes.length) {
      setError("Please select at least one job type.");
      return;
    }

    try {
      setSubmitting(true);

      const payload = {
        ...form,
        closingAt: form.closingAt || null,
      };

      await jobApi.create(payload);
      
      await loadCreatedJobs();

      setSuccess("Job published successfully.");

      setForm({
        title: "",
        company: "",
        description: "",
        location: "Bonny Island",
        jobTypes: [],
        indigeneOnly: false,
        closingAt: "",
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
          "Unable to publish this job. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-5 sm:p-6">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <BriefcaseBusiness size={22} />
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900">
            Create a Job
          </h3>
          <p className="text-sm text-slate-500">
            Publish a new opportunity for job seekers.
          </p>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Job Title
            </label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={160}
              placeholder="e.g. Mechanical Technician"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Company
            </label>
            <input
              name="company"
              value={form.company}
              onChange={handleChange}
              required
              maxLength={160}
              placeholder="e.g. NLNG"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Job Description
          </label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            maxLength={12000}
            rows={6}
            placeholder="Describe the job, responsibilities, and requirements..."
            className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Location
          </label>
          <input
            name="location"
            value={form.location}
            onChange={handleChange}
            placeholder="Bonny Island"
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Job Types / Departments
          </label>

          {loadingLookups ? (
            <p className="text-sm text-slate-500">Loading job types...</p>
          ) : jobTypes.length ? (
            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-3">
              {jobTypes.map((jobType) => (
                <label
                  key={jobType._id}
                  className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                >
                  <input
                    type="checkbox"
                    value={jobType._id}
                    checked={form.jobTypes.includes(jobType._id)}
                    onChange={handleJobTypeChange}
                    className="h-4 w-4 accent-red-600"
                  />
                  {jobType.label || jobType.name}
                </label>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No job types are available.
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4">
          <input
            type="checkbox"
            name="indigeneOnly"
            checked={form.indigeneOnly}
            onChange={handleChange}
            className="h-4 w-4 accent-red-600"
          />
          <span>
            <span className="block text-sm font-semibold text-slate-800">
              Bonny Indigenes Only
            </span>
            <span className="mt-1 block text-xs text-slate-500">
              Only eligible Bonny indigenes can apply.
            </span>
          </span>
        </label>

        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-700">
            Application Closing Date
          </label>
          <input
            type="date"
            name="closingAt"
            value={form.closingAt}
            onChange={handleChange}
            min={new Date().toISOString().split("T")[0]}
            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
          <p className="mt-1 text-xs text-slate-500">
            Optional. Leave blank if there is no closing date.
          </p>
        </div>

        <button
          type="submit"
          disabled={submitting || loadingLookups}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {submitting && <LoaderCircle size={18} className="animate-spin" />}
          {submitting ? "Publishing..." : "Publish Job"}
        </button>
      </form>

      {/* MY CREATED JOBS */}
<section className="mt-10">
  <div className="mb-5 flex items-center justify-between gap-3">
    <div>
      <h2 className="text-xl font-bold text-gray-900">
        My Created Jobs
      </h2>

      <p className="mt-1 text-sm text-gray-500">
        Manage your job postings and view applicants.
      </p>
    </div>

    <button
      type="button"
      onClick={loadCreatedJobs}
      disabled={loadingCreatedJobs}
      className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
    >
      <RefreshCw
        size={16}
        className={loadingCreatedJobs ? "animate-spin" : ""}
      />
      Refresh
    </button>
  </div>

  {jobsError && (
    <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
      {jobsError}
    </div>
  )}

  {loadingCreatedJobs ? (
    <div className="flex items-center justify-center gap-2 py-10 text-gray-500">
      <RefreshCw size={18} className="animate-spin" />
      Loading your jobs...
    </div>
  ) : createdJobs.length === 0 ? (
    <div className="rounded-xl border border-dashed border-gray-300 p-8 text-center">
      <BriefcaseBusiness
        size={32}
        className="mx-auto mb-3 text-gray-400"
      />

      <p className="font-medium text-gray-700">
        You haven't created any jobs yet.
      </p>

      <p className="mt-1 text-sm text-gray-500">
        Jobs you create will appear here.
      </p>
    </div>
  ) : (
    <div className="space-y-4">
      {createdJobs.map((job) => {
        const isExpired =
          job.closingAt &&
          new Date(job.closingAt).getTime() < Date.now();

        const isClosed = job.status === "closed";

        const statusLabel = isClosed
          ? "Closed"
          : isExpired
            ? "Expired"
            : "Published";

        const statusClass = isClosed
          ? "bg-gray-100 text-gray-600"
          : isExpired
            ? "bg-amber-100 text-amber-700"
            : "bg-green-100 text-green-700";

        return (
          <article
            key={job._id}
            className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-semibold text-gray-900">
                    {job.title}
                  </h3>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass}`}
                  >
                    {statusLabel}
                  </span>
                </div>

                <p className="text-sm font-medium text-gray-700">
                  {job.company}
                </p>

                <p className="mt-1 text-sm text-gray-500">
                  {job.location || "Bonny Island"}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-1.5">
                    <Users size={16} />
                    {job.applicationCount || 0} applicants
                  </span>

                  {job.closingAt && (
                    <span>
                      Closes:{" "}
                      {new Date(job.closingAt).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => openApplicants(job)}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  <Eye size={16} />
                  Applicants
                </button>

                {!isClosed && (
                  <button
                    type="button"
                    onClick={() => handleCloseJob(job._id)}
                    disabled={
                      actionLoading === `close-${job._id}`
                    }
                    className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Lock size={16} />
                    {actionLoading === `close-${job._id}`
                      ? "Closing..."
                      : "Close"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleDeleteJob(job._id)}
                  disabled={
                    actionLoading === `delete-${job._id}`
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  {actionLoading === `delete-${job._id}`
                    ? "Deleting..."
                    : "Delete"}
                </button>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  )}
</section>

{/* APPLICANTS PANEL */}
{selectedJob && (
  <section className="mt-8 rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
    <div className="mb-5 flex items-start justify-between gap-3">
      <div>
        <h2 className="text-lg font-bold text-gray-900">
          Applicants
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {selectedJob.title}
        </p>
      </div>

      <button
        type="button"
        onClick={() => {
          setSelectedJob(null);
          setApplicants([]);
        }}
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
      >
        Close
      </button>
    </div>

    {loadingApplicants ? (
      <div className="flex items-center justify-center gap-2 py-8 text-gray-500">
        <RefreshCw size={18} className="animate-spin" />
        Loading applicants...
      </div>
    ) : applicants.length === 0 ? (
      <div className="rounded-lg bg-gray-50 p-6 text-center">
        <Users
          size={28}
          className="mx-auto mb-2 text-gray-400"
        />

        <p className="font-medium text-gray-700">
          No applicants yet.
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Applicants will appear here when people apply.
        </p>
      </div>
    ) : (
      <div className="space-y-3">
        {applicants.map((application) => {
          const applicant = application.applicant;

          if (!applicant) return null;

          const applicantName =
            [
              applicant.firstName,
              applicant.middleName,
              applicant.surname,
            ]
              .filter(Boolean)
              .join(" ") ||
            applicant.fullName ||
            applicant.name ||
            "Applicant";

          return (
            <div
              key={application._id}
              className="flex flex-col gap-3 rounded-lg border border-gray-100 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Avatar
                  user={applicant}
                  size="md"
                  showName={false}
                />

                <div className="min-w-0">
                  <p className="truncate font-semibold text-gray-900">
                    {applicantName}
                  </p>

                  <p className="truncate text-sm text-gray-500">
                    {applicant.email || "No email provided"}
                  </p>

                  <p className="text-sm text-gray-500">
                    {applicant.phone || "No phone provided"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {applicant.indigeneStatus && (
                  <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                    {applicant.indigeneStatus}
                  </span>
                )}

                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium capitalize text-gray-700">
                  {application.status || "Applied"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </section>
)}
    </div>
  );
}