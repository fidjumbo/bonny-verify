import { ShieldCheck } from "lucide-react";

export default function AdminFutureIntegrations() {
  return (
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
  );
}