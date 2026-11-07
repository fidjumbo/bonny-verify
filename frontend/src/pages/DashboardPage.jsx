import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpenText,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

const shortcuts = [
  {
    to: "/jobs",
    icon: BriefcaseBusiness,
    title: "Find a job",
    text: "Explore job openings and manage your applications.",
    label: "Explore jobs",
    iconStyle: "bg-red-50 text-red-600",
    accent: "group-hover:text-red-600",
  },
  {
    to: "/opportunities",
    icon: CalendarDays,
    title: "Opportunities",
    text: "Discover scholarships, grants and community programmes.",
    label: "View opportunities",
    iconStyle: "bg-amber-50 text-amber-700",
    accent: "group-hover:text-amber-700",
  },
  {
    to: "/books",
    icon: BookOpenText,
    title: "Ibani & history",
    text: "Explore our language, culture and shared history.",
    label: "Explore library",
    iconStyle: "bg-emerald-50 text-emerald-700",
    accent: "group-hover:text-emerald-700",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();

  const fullName =
    user?.name ||
    user?.fullName ||
    [user?.firstName, user?.surname].filter(Boolean).join(" ") ||
    "there";

  const firstName = fullName.trim().split(/\s+/)[0];

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <main className="mx-auto min-w-0 w-full max-w-7xl space-y-7 overflow-x-clip px-3 py-5 sm:space-y-9 sm:px-6 sm:py-8 lg:px-8">
      {/* Welcome heading */}
      <header className="flex items-center justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-red-600 sm:text-sm sm:tracking-[0.18em]">
            Your community space
          </p>

          <h1 className="break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
            {greeting}, {firstName}.
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">
            Your next opportunity could start here. Explore jobs, discover
            programmes and celebrate our heritage.
          </p>
        </div>

        <Link
          to="/profile"
          aria-label="View your profile"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:h-14 sm:w-14"
        >
          {user?.profilePictureUrl ? (
            <img
              src={user.profilePictureUrl}
              alt=""
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <UserRound size={24} strokeWidth={1.8} />
          )}
        </Link>
      </header>

      {/* Welcome banner */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-red-700 via-red-600 to-rose-500 px-4 py-6 text-white shadow-lg shadow-red-900/10 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
        <div className="pointer-events-none absolute -right-16 -top-20 -z-10 h-64 w-64 rounded-full border-[36px] border-white/10 sm:-right-8 sm:-top-28 sm:h-80 sm:w-80" />

        <div className="pointer-events-none absolute -bottom-20 right-20 -z-10 h-48 w-48 rounded-full bg-white/10 blur-2xl sm:right-48" />

        <div className="relative z-10 max-w-2xl min-w-0">
          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-1.5 text-[9px] font-bold tracking-[0.12em] text-white sm:gap-2 sm:px-3 sm:text-xs sm:tracking-[0.16em]">
            <Sparkles size={14} className="shrink-0" />
            <span>YOUR BONNY, YOUR FUTURE</span>
          </span>

          <h2 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Small steps can
            <br className="hidden sm:block" /> open new doors.
          </h2>

          <p className="mt-3 max-w-lg text-sm leading-6 text-red-50 sm:text-base sm:leading-7">
            Discover meaningful opportunities, connect with work and help keep
            the Ibani language and Bonny Island history alive.
          </p>

          <Link
            to="/jobs"
            className="mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-red-700 shadow-sm transition hover:bg-red-50 focus:outline-none focus:ring-4 focus:ring-white/30"
          >
            Explore jobs
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="pointer-events-none absolute bottom-7 right-8 hidden items-center justify-center lg:flex">
          <div className="flex h-36 w-36 items-center justify-center rounded-full border border-white/20 bg-white/10">
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-white/10">
              <ShieldCheck size={60} strokeWidth={1.2} />
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-start gap-2 border-t border-white/20 pt-4 text-xs font-medium leading-5 text-red-50 sm:items-center sm:text-sm lg:hidden">
          <Clock3 size={16} className="mt-0.5 shrink-0 sm:mt-0" />
          <span>Keep moving forward, one step at a time.</span>
        </div>
      </section>

      {/* Section heading */}
      <section className="min-w-0">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-red-600">
              Get started
            </p>

            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Explore Bonny Verify
            </h2>

            <p className="mt-1 text-sm text-slate-500 sm:text-base">
              Choose what matters to you.
            </p>
          </div>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
          {shortcuts.map(
            ({
              to,
              icon: Icon,
              title,
              text,
              label,
              iconStyle,
              accent,
            }) => (
              <Link
                to={to}
                key={to}
                className="group flex min-w-0 min-h-56 flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconStyle}`}
                  >
                    <Icon size={23} strokeWidth={1.8} />
                  </span>

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-slate-100">
                    <ArrowRight size={18} />
                  </span>
                </div>

                <h3
                  className={`mt-5 break-words text-lg font-bold text-slate-900 transition ${accent}`}
                >
                  {title}
                </h3>

                <p className="mt-2 break-words text-sm leading-6 text-slate-600">
                  {text}
                </p>

                <span
                  className={`mt-auto inline-flex flex-wrap items-center gap-2 pt-5 text-sm font-bold text-slate-700 transition ${accent}`}
                >
                  {label}
                  <ArrowRight size={16} className="shrink-0" />
                </span>
              </Link>
            )
          )}
        </div>
      </section>

      {/* Profile reminder */}
      <section className="flex min-w-0 flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:p-6 lg:gap-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
          <ShieldCheck size={24} strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="break-words text-base font-bold text-slate-900 sm:text-lg">
            Help build a stronger community
          </h2>

          <p className="mt-1 break-words text-sm leading-6 text-slate-600">
            Keep your profile accurate so your personal information and job
            applications are easier to manage.
          </p>
        </div>

        <Link
          to="/profile"
          className="inline-flex min-h-11 max-w-full shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:self-center"
        >
          Review profile
          <ArrowRight size={16} />
        </Link>
      </section>

      <footer className="break-words pb-2 text-center text-xs leading-5 text-slate-400 sm:text-sm">
        Bonny Verify · Connecting our community to new possibilities.
      </footer>
    </main>
  );
}
