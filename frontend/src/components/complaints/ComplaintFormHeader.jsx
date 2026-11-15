
import { MessageSquareWarning, X } from "lucide-react";

export default function ComplaintFormHeader({ onClose }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-7">
      <div className="flex items-start gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <MessageSquareWarning size={22} />
        </div>

        <div>
          <h2 className="text-lg font-bold text-slate-900">
            Complaint details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Explain your concern clearly.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
        aria-label="Close complaint form"
      >
        <X size={19} />
      </button>
    </div>
  );
}
