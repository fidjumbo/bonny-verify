import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from "lucide-react";

import BookPageNavigation from "./BookPageNavigation";
import LanguageEntriesEditor from "./LanguageEntriesEditor";

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

const labelClass = "mb-2 block text-sm font-medium text-gray-700";

export default function BookPageEditor({
  form,
  currentPage,
  activePage,
  setActivePage,
  setError,
  updatePage,
  addPage,
  removePage,
  addLanguageEntry,
  updateLanguageEntry,
  removeLanguageEntry,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-4 sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Book pages</h2>
          <p className="mt-1 text-xs text-gray-500 sm:text-sm">
            Write your book one page at a time.
          </p>
        </div>

        <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
          Page {activePage + 1} of {form.pages.length}
        </span>
      </div>

      <BookPageNavigation
        pages={form.pages}
        activePage={activePage}
        setActivePage={setActivePage}
        addPage={addPage}
        setError={setError}
      />

      <div className="space-y-6 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-semibold text-gray-900">
            Page {activePage + 1}
          </h3>

          <button
            type="button"
            onClick={removePage}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-red-600 hover:text-red-800"
          >
            <Trash2 size={15} />
            Remove page
          </button>
        </div>

        <div>
          <label className={labelClass}>Page title (optional)</label>
          <input
            className={inputClass}
            value={currentPage.title}
            onChange={(e) => updatePage("title", e.target.value)}
            placeholder={`Page ${activePage + 1} title`}
          />
        </div>

        {form.type === "language" ? (
          <LanguageEntriesEditor
            languageEntries={currentPage.languageEntries}
            removeLanguageEntry={removeLanguageEntry}
            updateLanguageEntry={updateLanguageEntry}
            addLanguageEntry={addLanguageEntry}
          />
        ) : (
          <div>
            <label className={labelClass}>History page content</label>
            <textarea
              className={`${inputClass} min-h-64 resize-y leading-7`}
              value={currentPage.text}
              onChange={(e) => updatePage("text", e.target.value)}
              placeholder="Write the history for this page..."
            />
          </div>
        )}

        {/* Previous and next */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            disabled={activePage === 0}
            onClick={() => setActivePage((current) => current - 1)}
            className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={17} />
            Previous
          </button>

          {activePage < form.pages.length - 1 ? (
            <button
              type="button"
              onClick={() => setActivePage((current) => current + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700"
            >
              Next page
              <ChevronRight size={17} />
            </button>
          ) : (
            <button
              type="button"
              onClick={addPage}
              className="inline-flex items-center gap-2 rounded-xl bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700"
            >
              <Plus size={17} />
              Add next page
            </button>
          )}
        </div>
      </div>
    </section>
  );
}