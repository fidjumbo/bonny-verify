
import { Building2, FileText } from "lucide-react";

export default function ComplaintFormFields({
  form,
  onUpdate,
  error,
}) {
  return (
    <div className="space-y-5 p-5 sm:p-7">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Company */}
      <div>
        <label
          htmlFor="company"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Company / workplace
          <span className="ml-1 text-red-600">*</span>
        </label>

        <div className="relative">
          <Building2
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="company"
            name="company"
            value={form.company}
            onChange={onUpdate}
            required
            minLength={2}
            maxLength={160}
            placeholder="Enter company or workplace name"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
          />
        </div>
      </div>

      {/* Subject */}
      <div>
        <label
          htmlFor="subject"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Complaint subject
          <span className="ml-1 text-red-600">*</span>
        </label>

        <div className="relative">
          <FileText
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            id="subject"
            name="subject"
            value={form.subject}
            onChange={onUpdate}
            required
            minLength={3}
            maxLength={180}
            placeholder="Briefly describe the issue"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label
          htmlFor="description"
          className="mb-2 block text-sm font-semibold text-slate-700"
        >
          Full complaint
          <span className="ml-1 text-red-600">*</span>
        </label>

        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={onUpdate}
          required
          minLength={10}
          maxLength={12000}
          rows={7}
          placeholder="Explain what happened, when it happened, and any details that may help the Job Office understand your complaint..."
          className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
        />

        <div className="mt-2 flex justify-end">
          <span className="text-xs text-slate-400">
            {form.description.length.toLocaleString()} / 12,000
            characters
          </span>
        </div>
      </div>

      {/* Note */}
      <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
        <p className="text-xs leading-5 text-slate-500">
          Please provide accurate information. Your complaint
          will be associated with your account and sent to the
          Job Office manager.
        </p>
      </div>
    </div>
  );
}
