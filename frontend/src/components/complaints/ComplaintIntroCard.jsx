
import {
  MessageSquareWarning,
  Plus,
  ShieldCheck,
} from "lucide-react";

export default function ComplaintIntroCard({ onOpenForm }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="grid gap-0 md:grid-cols-[1fr_auto]">
        <div className="p-6 sm:p-8">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <MessageSquareWarning size={24} />
          </div>

          <h2 className="text-lg font-bold text-slate-900">
            Your concerns matter
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
            Use this section to report workplace concerns, issues
            with job applications, or other matters that require
            the attention of the Job Office. Provide clear details
            so the manager can understand your complaint.
          </p>

          <button
            type="button"
            onClick={onOpenForm}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
          >
            <Plus size={17} />
            Write a complaint
          </button>
        </div>

        <div className="flex items-center justify-center border-t border-slate-100 bg-slate-50 p-6 md:border-l md:border-t-0 md:px-10">
          <div className="max-w-[190px] text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-red-600 shadow-sm ring-1 ring-slate-200">
              <ShieldCheck size={27} />
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-800">
              Job Office Support
            </p>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              Your complaint will be sent to the authorized
              manager for review.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
