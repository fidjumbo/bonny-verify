
import { CheckCircle2, X } from "lucide-react";

export default function ComplaintSuccessMessage({
  success,
  onDismiss,
}) {
  if (!success) return null;

  return (
    <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
      <CheckCircle2
        size={20}
        className="mt-0.5 shrink-0 text-green-600"
      />

      <div className="flex-1">
        <p className="text-sm font-semibold">
          Complaint submitted
        </p>

        <p className="mt-1 text-sm">{success}</p>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        className="rounded-lg p-1 text-green-700 hover:bg-green-100"
        aria-label="Dismiss success message"
      >
        <X size={17} />
      </button>
    </div>
  );
}
