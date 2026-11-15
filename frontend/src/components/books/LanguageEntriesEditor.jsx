import { Plus, Trash2 } from "lucide-react";

export default function LanguageEntriesEditor({
  languageEntries,
  removeLanguageEntry,
  updateLanguageEntry,
  addLanguageEntry,
}) {
  const inputClass =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-gray-900">
          Ibani and English entries
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Enter Ibani words and their English meanings.
        </p>
      </div>

      {languageEntries.map((entry, index) => (
        <div
          key={index}
          className="space-y-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-gray-700">
              Entry {index + 1}
            </span>

            <button
              type="button"
              onClick={() => removeLanguageEntry(index)}
              className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
              title="Remove entry"
            >
              <Trash2 size={17} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Ibani</label>
              <input
                className={inputClass}
                value={entry.ibani}
                onChange={(e) =>
                  updateLanguageEntry(index, "ibani", e.target.value)
                }
                placeholder="e.g. Wari"
              />
            </div>

            <div>
              <label className={labelClass}>English meaning</label>
              <input
                className={inputClass}
                value={entry.english}
                onChange={(e) =>
                  updateLanguageEntry(index, "english", e.target.value)
                }
                placeholder="e.g. House"
              />
            </div>
          </div>
        </div>
      ))}

      <button
        type="button"
        onClick={addLanguageEntry}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-red-300 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
      >
        <Plus size={17} />
        Add Ibani-English entry
      </button>
    </div>
  );
}