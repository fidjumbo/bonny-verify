
import { BriefcaseBusiness } from "lucide-react";
import { getErrorMessage } from "../../api.js";

export default function RecentJobs({ query, jobs }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Recent job openings
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Recently listed opportunities on the job portal.
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <BriefcaseBusiness size={20} />
        </div>
      </div>

      <div className="p-5 sm:p-6">
        {query.isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : query.isError ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            {getErrorMessage(query.error, "Unable to load jobs.")}
          </div>
        ) : jobs.length === 0 ? (
          <div className="rounded-xl bg-slate-50 px-4 py-10 text-center">
            <BriefcaseBusiness size={30} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-medium text-slate-600">
              No jobs found.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {jobs.map((job) => (
              <article
                key={job._id || job.id}
                className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                    <BriefcaseBusiness size={19} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900">
                      {job.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {job.company || "Employer"} ·{" "}
                      {job.department?.name ||
                        job.department ||
                        "Department not set"}
                    </p>
                  </div>
                </div>

                <span
                  className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    String(job.status || "published").toLowerCase() ===
                    "closed"
                      ? "bg-slate-100 text-slate-600"
                      : String(job.status || "published").toLowerCase() ===
                          "draft"
                        ? "bg-amber-50 text-amber-700"
                        : "bg-emerald-50 text-emerald-700"
                  }`}
                >
                  {job.status || "Published"}
                </span>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
