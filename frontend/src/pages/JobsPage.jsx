
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  CalendarDays,
  MapPin,
} from "lucide-react";

import { jobApi, unwrapData, getErrorMessage } from "../api.js";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import EmptyState from "../components/EmptyState.jsx";
import Notice from "../components/Notice.jsx";

function recordsFrom(response) {
  const data = unwrapData(response);

  if (Array.isArray(data)) return data;

  return data?.items || data?.jobs || data?.results || data?.applications || [];
}

export default function JobsPage() {
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
  queryKey: ["jobs", page],
  queryFn: () =>
    jobApi.list({
      page,
      limit: 10,
    }),
  keepPreviousData: true,
});

  const jobs = recordsFrom(data);

  const pagination = unwrapData(data) || {};

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <PageHeader
        eyebrow="WORK & CAREER"
        title="Find your next opportunity"
        description="Explore available positions and keep track of your applications."
       action={
  <div className="flex flex-wrap items-center gap-2">
    <Link
      to="/jobs/job-office/apply"
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700"
    >
      <BriefcaseBusiness size={17} />
      Creat An Application
    </Link>

    <Link
      to="/jobs/my-applications"
      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-700"
    >
      <BriefcaseBusiness size={17} />
      My applications
    </Link>
  </div>
}
      />

      {/* Loading, error, and empty states */}
      {isLoading ? (
        <Loading label="Loading job openings..." />
      ) : isError ? (
        <Notice type="error">
          {getErrorMessage(
            error,
            "Unable to load jobs. Check that your backend is running."
          )}
        </Notice>
      ) : jobs.length === 0 ? (
        <EmptyState
          title="No job openings found"
          description="Try a different search or come back later for new openings."
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-slate-500">
              <span className="font-semibold text-slate-900">
                {pagination.total ?? jobs.length}
              </span>{" "}
              {pagination.total === 1 ? "opening" : "openings"}{" "}
              available
            </p>
          </div>

          {/* Job cards */}
          <div className="space-y-4">
            {jobs.map((job) => (
              <article
                key={job._id || job.id}
                className="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-red-100 hover:shadow-md sm:p-6"
              >
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600 sm:h-14 sm:w-14">
                    <BriefcaseBusiness size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        {job.status || "Published"}
                      </span>

                      {job.closingAt && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <CalendarDays size={14} />
                          Closes{" "}
                          {new Date(job.closingAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>

                    <h2 className="mt-3 text-lg font-bold leading-snug text-slate-900 transition group-hover:text-red-700 sm:text-xl">
                      {job.title || "Untitled position"}
                    </h2>

                    <p className="mt-1 text-sm font-medium text-slate-600">
                      {job.company ||
                        job.companyName ||
                        "Bonny Island employer"}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={15} className="text-slate-400" />
                        {job.location || "Bonny Island"}
                      </span>

                      {(job.department?.name || job.department) && (
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          {job.department?.name || job.department}
                        </span>
                      )}
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">
                      {job.description ||
                        "Open the job details to learn more about this position."}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                      <span className="text-xs text-slate-500">
                        {job.applicationCount ?? 0} applications
                      </span>

                      <Link
                        to={`/jobs/${job._id || job.id}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                      >
                        View details
                        <ArrowRight size={16} />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>

            <span className="text-sm text-slate-500">
              Page <span className="font-semibold text-slate-900">{page}</span>
              {pagination.pages ? ` of ${pagination.pages}` : ""}
            </span>

            <button
              type="button"
              className="min-h-10 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              disabled={
                jobs.length < 10 ||
                (pagination.pages && page >= pagination.pages)
              }
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
