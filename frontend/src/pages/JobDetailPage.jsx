
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Building2,
  Clock3,
  Users,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";

import { jobApi, unwrapData, getErrorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const jobQuery = useQuery({
    queryKey: ["job", id],
    queryFn: async () => unwrapData(await jobApi.detail(id)),
  });

  const mutation = useMutation({
    mutationFn: () => jobApi.apply(id, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-applications"] });
    },
  });

  if (jobQuery.isLoading) {
    return <Loading label="Loading job details..." />;
  }

  if (jobQuery.isError) {
    return (
      <Notice type="error">
        {getErrorMessage(jobQuery.error, "Unable to load this job.")}
      </Notice>
    );
  }

  const job = jobQuery.data?.job || jobQuery.data;

  if (!job) {
    return <Notice type="error">This job could not be found.</Notice>;
  }

  const department = job.department?.name || job.department;
  const company = job.company || job.companyName || "Bonny Island employer";
  const location = job.location || "Bonny Island";
  const isClosed = job.status?.toLowerCase() === "closed";

  const skills = Array.isArray(job.requiredSkills)
    ? job.requiredSkills
    : [];

  return (
    <div className="mx-auto w-full max-w-7xl p-2 space-y-6 pb-10">
      {/* Back navigation */}
      <Link
        to="/jobs"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-red-600"
      >
        <ArrowLeft size={17} />
        Back to available jobs
      </Link>

      {/* Job header */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-1.5 bg-red-600" />

        <div className="p-5 sm:p-7 lg:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex min-w-0 gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600 sm:h-16 sm:w-16">
                <BriefcaseBusiness size={28} />
              </div>

              <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      isClosed
                        ? "bg-slate-100 text-slate-600"
                        : "bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {job.status || "Published"}
                  </span>

                  {job.closingAt && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
                      <Clock3 size={13} />
                      Closes {new Date(job.closingAt).toLocaleDateString()}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {job.title || "Position details"}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
                  <span className="inline-flex items-center gap-2">
                    <Building2 size={16} className="text-slate-400" />
                    {company}
                  </span>

                  <span className="inline-flex items-center gap-2">
                    <MapPin size={16} className="text-slate-400" />
                    {location}
                  </span>

                  {department && (
                    <span className="inline-flex items-center gap-2">
                      <BriefcaseBusiness
                        size={16}
                        className="text-slate-400"
                      />
                      {department}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <Link
              to="/my-applications"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            >
              My applications
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Application feedback */}
      {mutation.isSuccess && (
        <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">Application submitted</p>
            <p className="mt-1">
              Your application request was submitted. You can track its
              progress from My Applications.
            </p>
          </div>
        </div>
      )}

      {mutation.isError && (
        <Notice type="error">
          {getErrorMessage(mutation.error, "Could not submit your application.")}
        </Notice>
      )}

      {/* Main content */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        {/* Job information */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <BriefcaseBusiness size={20} />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  About this position
                </h2>
                <p className="text-sm text-slate-500">
                  Job description and responsibilities
                </p>
              </div>
            </div>

            <div className="whitespace-pre-line text-sm leading-7 text-slate-600">
              {job.description ||
                "The employer has not added a full description yet."}
            </div>
          </section>

          {department && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Building2 size={20} />
                </div>

                <h2 className="text-lg font-bold text-slate-900">
                  Department
                </h2>
              </div>

              <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
                {department}
              </p>
            </section>
          )}

          {skills.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
              <div className="mb-4 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Required skills and qualifications
                  </h2>
                  <p className="text-sm text-slate-500">
                    Skills listed by the employer
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {skills.map((skill, index) => {
                  const name = skill.name || skill;

                  return (
                    <span
                      key={name || index}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700"
                    >
                      {name}
                    </span>
                  );
                })}
              </div>
            </section>
          )}

          {job.eligibility?.indigeneOnly && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <ShieldCheck size={20} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Indigene-only position</p>
                <p className="mt-1">
                  This position is restricted to Bonny indigenes.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Application panel */}
        <aside className="space-y-5 lg:sticky lg:top-6">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <p className="text-sm font-medium text-slate-500">
                Interested in this opportunity?
              </p>

              <h2 className="mt-1 text-xl font-bold text-slate-900">
                Ready to apply?
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Submit your application and track its progress from your
                applications page.
              </p>
            </div>

            <div className="space-y-4 border-y border-slate-100 py-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <MapPin size={17} />
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Location
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {location}
                  </p>
                </div>
              </div>

              {job.closingAt && (
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <CalendarDays size={17} />
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Application deadline
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {new Date(job.closingAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              )}

              {job.applicationCount !== undefined && (
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <Users size={17} />
                  </div>

                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                      Applicants
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {job.applicationCount}
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              disabled={mutation.isPending || isClosed}
              onClick={() => mutation.mutate()}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              {mutation.isPending ? (
                "Submitting application..."
              ) : isClosed ? (
                "Applications are closed"
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  Apply for this job
                </>
              )}
            </button>

            <p className="mt-4 text-center text-xs leading-5 text-slate-400">
              Your profile details may be used during the application review.
            </p>
          </section>

          <div className="rounded-2xl border border-red-100 bg-red-50/70 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-red-600">
                <CheckCircle2 size={18} />
              </div>

              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Keep your profile updated
                </h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  Make sure your skills and personal details are accurate
                  before applying.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
