
import { Send } from "lucide-react";
import { Link } from "react-router-dom";

export default function OpportunityFormActions({ isPending }) {
  return (
    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
      <Link
        to="/opportunities"
        className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        Cancel
      </Link>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? "Publishing..."
          : "Publish opportunity"}

        <Send size={16} />
      </button>
    </div>
  );
}
