
import { Plus } from "lucide-react";

export default function ComplaintPageHeader({ onOpenForm }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <span className="h-1 w-7 rounded-full bg-red-600" />

          <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">
            Workplace Support
          </p>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Workplace complaints
        </h1>

        <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
          Have a concern about your workplace or the job application
          process? Send your complaint to the Job Office.
        </p>
      </div>

      <button
        type="button"
        onClick={onOpenForm}
        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100"
      >
        <Plus size={18} />
        Submit complaint
      </button>
    </div>
  );
}
