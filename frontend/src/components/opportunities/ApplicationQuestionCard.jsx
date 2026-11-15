
import { Trash2 } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-2 focus:ring-red-50";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

export default function ApplicationQuestionCard({
  field,
  index,
  fieldTypes,
  updateField,
  removeField,
}) {
  return (
    <div className="rounded-xl border border-slate-200 p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Question {index + 1}
        </p>

        <button
          type="button"
          onClick={() => removeField(index)}
          className="flex items-center gap-1 rounded-lg p-2 text-xs font-medium text-red-600 hover:bg-red-50"
        >
          <Trash2 size={15} />
          Remove
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <label className={labelClass}>
            Question / field label *
          </label>

          <input
            value={field.label}
            onChange={(e) =>
              updateField(index, "label", e.target.value)
            }
            className={inputClass}
            placeholder="e.g. Applicant's full name"
            maxLength={120}
            required
          />
        </div>

        <div>
          <label className={labelClass}>
            Response type
          </label>

          <select
            value={field.type}
            onChange={(e) =>
              updateField(index, "type", e.target.value)
            }
            className={inputClass}
          >
            {fieldTypes.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {(field.type === "image" || field.type === "pdf") && (
          <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
            {field.type === "image"
              ? "Applicants will upload a JPG, PNG or WebP image. Maximum file size: 10MB."
              : "Applicants will upload a PDF document. Maximum file size: 10MB."}
          </div>
        )}

        <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={field.required}
            onChange={(e) =>
              updateField(index, "required", e.target.checked)
            }
            className="h-4 w-4 accent-red-600"
          />
          This question is required
        </label>
      </div>
    </div>
  );
}
