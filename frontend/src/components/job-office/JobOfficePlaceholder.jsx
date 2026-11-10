
import { Users } from "lucide-react";

export default function JobOfficePlaceholder({ sectionLabel }) {
  return (
    <div className="px-5 py-12 text-center">
      <Users size={32} className="mx-auto text-slate-300" />

      <p className="mt-3 text-sm font-semibold text-slate-700">
        {sectionLabel}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        We’ll connect this section next.
      </p>
    </div>
  );
}
