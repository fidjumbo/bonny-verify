import { useQuery } from "@tanstack/react-query";
import {
  ShieldCheck,
  BriefcaseBusiness,
  UsersRound,
  CalendarDays,
  MessageCircle,
  ArrowRight,
  LockKeyhole,
  BookOpenText,
} from "lucide-react";
import { Link } from "react-router-dom";
import { jobApi, unwrapData, getErrorMessage } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";

export default function AdminPage() {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: ["admin-jobs"],
    queryFn: () => jobApi.list({ page: 1, limit: 10 }),
  });

  const data = unwrapData(query.data);
  const jobs = Array.isArray(data) ? data : data?.items || data?.jobs || [];

  if (!["admin", "superadmin", "job_manager"].includes(user?.role)) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
        You do not have permission to access this page.
      </div>
    );
  }

  const managementCards = [
    {
      title: "Help & Support",
      description:
        "View user complaints about the platform, respond to messages and resolve support requests.",
      icon: MessageCircle,
      link: "/admin/support",
      action: "Open Support Inbox",
      color: "bg-red-50 text-red-600",
    },
    {
      title: "User Management",
      description:
        "View registered users, search accounts and filter indigenes and non-indigenes.",
      icon: UsersRound,
      link: "/admin/users",
      action: "Manage Users",
      color: "bg-blue-50 text-blue-600",
    },

    {
      title: "Chairman Account",
      description:
        "View and update the Job Office Chairman's login email and password.",
      icon: ShieldCheck,
      link: "/admin/chairman",
      action: "Manage Chairman Account",
      color: "bg-amber-50 text-amber-600",
    },

    {
  title: "Language & History Review",
  description:
    "Review submitted Ibani language and Bonny Island history books. Approve or reject submissions.",
  icon: BookOpenText,
  link: "/admin/books/review",
  action: "Review Submitted Books",
  color: "bg-emerald-50 text-emerald-600",
},
  ];

  return (
    <div className="space-y-6 pb-8">
      <PageHeader
        eyebrow="RESTRICTED AREA"
        title="Administration"
        description="Manage and oversee Bonny Verify platform operations."
      />

      {/* Security notice */}
      <div className="flex items-start gap-4 rounded-2xl border border-red-100 bg-red-50 p-4 sm:p-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-red-600 shadow-sm">
          <ShieldCheck size={23} />
        </div>

        <div className="min-w-0">
          <h2 className="font-semibold text-red-900">Administrative access</h2>
          <p className="mt-1 text-sm leading-6 text-red-800/80">
            This area is restricted to authorized platform accounts.
            Administrative permissions are controlled by the backend.
          </p>
          <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold capitalize text-red-700">
            <LockKeyhole size={13} />
            {user?.role?.replace("_", " ")}
          </div>
        </div>
      </div>

      {/* Dashboard statistics */}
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

      {/* Management sections */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Platform Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Access your administrative tools and manage platform activities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {managementCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-red-200 hover:shadow-md sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <ArrowRight
                    size={19}
                    className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-red-600"
                  />
                </div>

                <h3 className="mt-5 text-base font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 min-h-12 text-sm leading-6 text-slate-500">
                  {item.description}
                </p>

                <Link
                  to={item.link}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 sm:w-auto"
                >
                  {item.action}
                  <ArrowRight size={16} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent jobs */}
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

      {/* Future integrations */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck size={20} className="mt-0.5 shrink-0 text-slate-500" />
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              More administrative tools
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              Job application review, employment records, staff assignment,
              complaint resolution and official language/history management will
              be integrated as their respective modules are completed. This
              dashboard does not assign or change account permissions.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
