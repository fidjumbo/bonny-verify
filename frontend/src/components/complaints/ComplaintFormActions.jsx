
import { LoaderCircle, Send } from "lucide-react";

export default function ComplaintFormActions({
  isPending,
  onClose,
}) {
  return (
    <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
      <button
        type="button"
        onClick={onClose}
        disabled={isPending}
        className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? (
          <>
            <LoaderCircle
              size={18}
              className="animate-spin"
            />
            Submitting...
          </>
        ) : (
          <>
            <Send size={17} />
            Send complaint
          </>
        )}
      </button>
    </div>
  );
}
