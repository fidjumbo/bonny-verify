
import { Award, Plus, Trash2 } from "lucide-react";

export default function EditCertifications({
  qualifications,
  onChange,
  onAdd,
  onRemove,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Award size={20} />
          </span>

          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Certifications / Qualifications
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Add your education, professional qualifications, and training.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onAdd}
          disabled={qualifications.length >= 30}
          className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus size={16} />
          Add
        </button>
      </div>

      {qualifications.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-7 text-center">
          <p className="text-sm text-gray-500">
            No qualifications added yet.
          </p>

          <button
            type="button"
            onClick={onAdd}
            className="mt-3 text-sm font-semibold text-red-600 hover:text-red-700"
          >
            Add your first qualification
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {qualifications.map((qualification, index) => (
            <div
              key={qualification._id || index}
              className="rounded-xl border border-gray-200 p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-700">
                  Qualification {index + 1}
                </p>

                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  aria-label={`Remove qualification ${index + 1}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Institution / Organization
                  </label>

                  <input
                    type="text"
                    value={qualification.institution || ""}
                    onChange={(event) =>
                      onChange(index, "institution", event.target.value)
                    }
                    maxLength={150}
                    required
                    placeholder="e.g. Bonny Technical College"
                    className="min-h-11 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Field of Study / Qualification
                  </label>

                  <input
                    type="text"
                    value={qualification.fieldOfStudy || ""}
                    onChange={(event) =>
                      onChange(index, "fieldOfStudy", event.target.value)
                    }
                    maxLength={150}
                    required
                    placeholder="e.g. Mechanical Engineering"
                    className="min-h-11 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">
                    Year
                  </label>

                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    value={qualification.year ?? ""}
                    onChange={(event) =>
                      onChange(
                        index,
                        "year",
                        event.target.value === ""
                          ? ""
                          : Number(event.target.value)
                      )
                    }
                    placeholder="e.g. 2024"
                    className="min-h-11 w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
