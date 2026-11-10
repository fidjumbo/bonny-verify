
import {
  UserRoundCheck,
  UserRoundX,
  MessageSquareWarning,
  BriefcaseBusiness,
  ClipboardList,
} from "lucide-react";

const sections = [
  {
    id: "employed",
    label: "Employed People",
    description: "View people currently employed.",
    icon: UserRoundCheck,
  },
  {
    id: "unemployed",
    label: "Unemployed People",
    description: "View people currently seeking employment.",
    icon: UserRoundX,
  },
  {
    id: "complaints",
    label: "Complaints",
    description: "Review complaints submitted to the Job Office.",
    icon: MessageSquareWarning,
  },
  {
    id: "create-job",
    label: "Create Job",
    description: "Publish a new job opportunity.",
    icon: BriefcaseBusiness,
  },
  {
    id: "applications",
    label: "Job Applications",
    description: "Review and manage job applications.",
    icon: ClipboardList,
  },
];

export default function JobOfficeNavigation({
  activeSection,
  setActiveSection,
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sections.map((section) => {
        const Icon = section.icon;
        const isActive = activeSection === section.id;

        return (
          <button
            key={section.id}
            type="button"
            onClick={() => setActiveSection(section.id)}
            className={[
              "flex min-h-24 items-start gap-3 rounded-2xl border p-4 text-left transition",
              isActive
                ? "border-red-200 bg-red-50 ring-1 ring-red-100"
                : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50",
            ].join(" ")}
          >
            <div
              className={[
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                isActive
                  ? "bg-red-100 text-red-600"
                  : "bg-slate-100 text-slate-600",
              ].join(" ")}
            >
              <Icon size={20} />
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900">
                {section.label}
              </p>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                {section.description}
              </p>
            </div>
          </button>
        );
      })}
    </div>
  );
}

export { sections };
