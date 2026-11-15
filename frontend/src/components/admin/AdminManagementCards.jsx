import {
  ShieldCheck,
  UsersRound,
  MessageCircle,
  ArrowRight,
  BookOpenText,
} from "lucide-react";
import { Link } from "react-router-dom";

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

export default function AdminManagementCards() {
  return (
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
  );
}