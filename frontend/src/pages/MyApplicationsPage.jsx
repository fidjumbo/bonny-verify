import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
  ArrowUpRight,
  FileText,
  Search,
} from "lucide-react";

import { jobApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";
import EmptyState from "../components/EmptyState.jsx";

function getStatusStyle(status) {
  const value = String(status || "submitted").toLowerCase();

  if (["hired", "accepted", "approved"].includes(value)) {
    return "bg-emerald-50 text-emerald-700 ring-emerald-200";
  }

  if (["rejected", "declined"].includes(value)) {
    return "bg-red-50 text-red-700 ring-red-200";
  }

  if (["reviewing", "under review", "shortlisted"].includes(value)) {
    return "bg-blue-50 text-blue-700 ring-blue-200";
  }

  return "bg-amber-50 text-amber-700 ring-amber-200";
}

function getJobTypeNames(jobTypes) {
  if (!Array.isArray(jobTypes)) return [];

  return jobTypes
    .map((item) => {
      if (typeof item === "string") return item;

      return item?.name || item?.label || item?.title || "";
    })
    .filter(Boolean);
}

function getApplicationItems(response) {
  const body = unwrapData(response);

  if (Array.isArray(body)) return body;

  if (Array.isArray(body?.items)) return body.items;
  if (Array.isArray(body?.applications)) return body.applications;
  if (Array.isArray(body?.data)) return body.data;

  return [];
}

export default function MyApplicationsPage() {
  const query = useQuery({
    queryKey: ["my-applications"],
    queryFn: async () => {
      const [jobResponse, jobOfficeResponse] = await Promise.all([
        jobApi.myApplications({ page: 1, limit: 20 }),
        jobApi.myJobOfficeApplications({ page: 1, limit: 20 }),
      ]);

      const jobApplications = getApplicationItems(jobResponse).map((app) => ({
        ...app,
        applicationType: "job",
      }));

      const jobOfficeApplications = getApplicationItems(
        jobOfficeResponse
      ).map((app) => ({
        ...app,
        applicationType: "job-office",
      }));

      return [...jobApplications, ...jobOfficeApplications].sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      );
    },
  });

  const applications = query.data || [];

  return (
    <div className="mx-auto w-full p-2 max-w-7xl space-y-6 pb-10">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-red-600"
      >
        <ArrowLeft size={17} />
        Browse available jobs
      </Link>

      <PageHeader
        eyebrow="YOUR JOB SEARCH"
        title="My applications"
        description="Keep track of the jobs you have applied for and monitor your application progress."
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1.5 bg-red-600" />

        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <FileText size={24} />
            </div>

            <div>
              <p className="text-sm font-medium text-slate-500">
                Your submitted applications
              </p>

              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {applications.length}
                <span className="ml-2 text-sm font-medium text-slate-400">
                  {applications.length === 1
                    ? "application"
                    : "applications"}
                </span>
              </h2>
            </div>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            Find more jobs
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {query.isLoading ? (
        <Loading label="Loading your applications..." />
      ) : query.isError ? (
        <Notice type="error">
          {getErrorMessage(
            query.error,
            "Unable to load your applications."
          )}
        </Notice>
      ) : applications.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 shadow-sm sm:px-8">
          <EmptyState
            title="No applications yet"
            description="When you apply for a job, its progress will appear here."
          />

          <div className="mt-5 flex justify-center">
            <Link
              to="/jobs"
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <Search size={17} />
              Explore available jobs
            </Link>
          </div>
        </div>
      ) : (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Application history
            </h2>

            <span className="text-sm text-slate-500">
              Latest applications
            </span>
          </div>

          <div className="space-y-3">
            {applications.map((app) => {
              const job = app.job || {};
              const jobTypeNames = getJobTypeNames(app.jobTypes);
              const isJobOffice = app.applicationType === "job-office";

              const status = app.status || "Submitted";

              const title = isJobOffice
                ? jobTypeNames.length > 0
                  ? jobTypeNames.join(", ")
                  : "Job Office application"
                : job.title || app.jobTitle || "Job application";

              const company = isJobOffice
                ? "Bonny Island Job Office"
                : job.company ||
                  job.companyName ||
                  app.company ||
                  "Bonny Island employer";

              const location = job.location || "Bonny Island";
              const jobId = job._id || job.id;

              return (
                <article
                  key={`${app.applicationType}-${app._id || app.id}`}
                  className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-red-200 hover:shadow-md sm:p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-slate-600 transition group-hover:bg-red-50 group-hover:text-red-600">
                      <BriefcaseBusiness size={22} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                            {title}
                          </h3>

                          <p className="mt-1 text-sm font-medium text-slate-500">
                            {company}
                          </p>
                        </div>

                        <span
                          className={`inline-flex w-fit items-center rounded-full px-3 py-1.5 text-xs font-semibold capitalize ring-1 ring-inset ${getStatusStyle(
                            status
                          )}`}
                        >
                          {status}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                        <span className="inline-flex items-center gap-2">
                          <MapPin size={15} />
                          {location}
                        </span>

                        <span className="inline-flex items-center gap-2">
                          <CalendarDays size={15} />
                          Applied{" "}
                          {app.createdAt
                            ? new Date(app.createdAt).toLocaleDateString()
                            : "recently"}
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className="text-xs font-medium text-slate-400">
                          Application ID: {app._id || app.id || "Not available"}
                        </span>

                        {isJobOffice ? (
                          app.cvUrl ? (
                            <a
                              href={app.cvUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 transition hover:text-red-700"
                            >
                              View submitted CV
                              <ArrowUpRight size={16} />
                            </a>
                          ) : (
                            <span className="text-xs font-medium text-slate-400">
                              Submitted to Job Office
                            </span>
                          )
                        ) : jobId ? (
                          <Link
                            to={`/jobs/${jobId}`}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 transition hover:text-red-700"
                          >
                            View job
                            <ArrowUpRight size={16} />
                          </Link>
                        ) : (
                          <span className="text-xs font-medium text-slate-400">
                            Submitted
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
