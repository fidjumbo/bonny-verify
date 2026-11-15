import { CalendarDays, FileText } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-2 focus:ring-red-50";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

export default function OpportunityDetailsForm({
  form,
  update,
  categories,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <FileText size={21} />
        </div>

        <div>
          <h2 className="font-bold text-slate-900">
            Opportunity details
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Tell people what you are offering.
          </p>
        </div>
      </div>

      <div className="space-y-5 p-5 sm:p-6">
        <div>
          <label className={labelClass}>
            Opportunity title *
          </label>

          <input
            name="title"
            value={form.title}
            onChange={update}
            className={inputClass}
            placeholder="e.g. JAMB registration sponsorship 2027"
            minLength={3}
            maxLength={180}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Opportunity category *
          </label>

          <select
            name="category"
            value={form.category}
            onChange={update}
            className={inputClass}
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelClass}>
            Description and eligibility *
          </label>

          <textarea
            name="description"
            value={form.description}
            onChange={update}
            className={`${inputClass} min-h-40 resize-y`}
            placeholder="Explain what you are offering, who qualifies, how people will benefit and any other important information..."
            minLength={10}
            maxLength={12000}
            required
          />

          <p className="mt-2 text-right text-xs text-slate-400">
            {form.description.length}/12000
          </p>
        </div>

        <div>
          <label className={labelClass}>
            Requirements
          </label>

          <textarea
            name="requirements"
            value={form.requirements}
            onChange={update}
            className={`${inputClass} min-h-28 resize-y`}
            placeholder={"One requirement per line\nMust be a Bonny Island resident\nMust be 18 years or older"}
          />

          <p className="mt-2 text-xs text-slate-400">
            Enter each requirement on a separate line.
          </p>
        </div>

        <div>
          <label className={labelClass}>
            Application deadline
          </label>

          <div className="relative">
            <CalendarDays
              size={17}
              className="absolute left-4 top-3.5 text-slate-400"
            />

            <input
              type="date"
              name="deadline"
              value={form.deadline}
              onChange={update}
              min={new Date().toISOString().split("T")[0]}
              className={`${inputClass} pl-11`}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
