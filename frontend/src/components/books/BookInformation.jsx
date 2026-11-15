
import { BookOpenText } from "lucide-react";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

const labelClass = "mb-2 block text-sm font-medium text-gray-700";

export default function BookInformation({
  form,
  editId,
  updateBook,
  changeType,
}) {
  return (
    <section className="space-y-5 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-7">
      <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
        <div className="rounded-xl bg-red-50 p-3 text-red-600">
          <BookOpenText size={23} />
        </div>
        <div>
          <h2 className="font-semibold text-gray-900">Book information</h2>
          <p className="text-xs text-gray-500 sm:text-sm">
            Tell readers what your book is about.
          </p>
        </div>
      </div>

      <div>
        <label className={labelClass}>Book title *</label>
        <input
          className={inputClass}
          value={form.title}
          onChange={(e) => updateBook("title", e.target.value)}
          placeholder="e.g. Everyday Ibani greetings"
          maxLength={180}
        />
      </div>

      <div>
        <label className={labelClass}>Book type *</label>
        <select
          className={inputClass}
          value={form.type}
          onChange={(e) => changeType(e.target.value)}
        >
          <option value="language">Ibani Language</option>
          <option value="history">Bonny Island History</option>
        </select>
      </div>

      <div>
        <label className={labelClass}>
          {editId
            ? "Continue working on your book from where you stopped."
            : "Preserve the Ibani language and document the history of Bonny Island."}
        </label>
        <textarea
          className={`${inputClass} min-h-24 resize-y`}
          value={form.description}
          onChange={(e) => updateBook("description", e.target.value)}
          placeholder="What will readers learn from this book?"
          maxLength={3000}
        />
      </div>
    </section>
  );
}
