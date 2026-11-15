import {
  BriefcaseBusiness,
  UsersRound,
  CalendarDays,
} from "lucide-react";

export default function AdminStatistics({ query, data, jobs }) {
  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">
            Recent jobs
          </span>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <BriefcaseBusiness size={21} />
          </div>
        </div>

        <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
          {query.isLoading
            ? "—"
            : (data?.total ?? jobs.length).toLocaleString()}
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Job openings in the current listing
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">
            Staff tools
          </span>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <UsersRound size={21} />
          </div>
        </div>

        <p className="mt-4 text-xl font-bold text-slate-900">
          Role controlled
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Restricted administrative operations
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-500">
            Opportunity review
          </span>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CalendarDays size={21} />
          </div>
        </div>

        <p className="mt-4 text-xl font-bold text-slate-900">
          Backend dependent
        </p>

        <p className="mt-1 text-xs text-slate-500">
          Opportunity administration
        </p>
      </div>
    </section>
  );
}