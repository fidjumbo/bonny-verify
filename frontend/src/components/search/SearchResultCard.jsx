
import { Link } from "react-router-dom";
import {
  ArrowRight,
  UserRound,
  BriefcaseBusiness,
  BookOpen,
  GraduationCap,
} from "lucide-react";

export default function SearchResultCard({ result, type }) {
  const id = result._id || result.id;

  const config = {
    user: {
      label: "USER",
      icon: UserRound,
      route: `/profile/${id}`,
      title: `${result.firstName || ""} ${result.surname || ""}`.trim(),
      subtitle: "Bonny Verify member",
    },

    job: {
      label: "JOB",
      icon: BriefcaseBusiness,
      route: `/jobs/${id}`,
      title: result.title || "Untitled job",
      subtitle: [result.company, result.location]
        .filter(Boolean)
        .join(" · "),
    },

    opportunity: {
      label: "OPPORTUNITY",
      icon: GraduationCap,
      route: `/opportunities/${id}`,
      title: result.title || "Untitled opportunity",
      subtitle: result.category || "Community opportunity",
    },

    book: {
      label: "BOOK",
      icon: BookOpen,
      route: `/books/${id}`,
      title: result.title || "Untitled book",
      subtitle:
        result.type === "language"
          ? "Ibani Language Book"
          : result.type === "history"
            ? "Bonny Island History Book"
            : result.type || "Community book",
    },
  };

  const item = config[type];

  if (!item || !id) return null;

  const Icon = item.icon;

  return (
    <Link
      to={item.route}
      className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:border-red-200 hover:shadow-sm sm:gap-4 sm:p-5"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-red-50 text-red-600">
        {type === "user" && result.profilePictureUrl ? (
          <img
            src={result.profilePictureUrl}
            alt={item.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <Icon size={23} />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <span className="text-[10px] font-bold tracking-wider text-red-600">
          {item.label}
        </span>

        <h3 className="mt-1 truncate text-sm font-bold text-slate-900">
          {item.title}
        </h3>

        {item.subtitle && (
          <p className="mt-1 truncate text-xs text-slate-500">
            {item.subtitle}
          </p>
        )}
      </div>

      <ArrowRight
        size={18}
        className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-red-600"
      />
    </Link>
  );
}
