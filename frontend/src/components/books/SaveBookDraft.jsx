import { Save } from "lucide-react";

export default function SaveBookDraft({
  saveDraft,
  saving,
  isPublished,
  editId,
}) {
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <h3 className="font-semibold text-gray-900">Save your progress</h3>
        <p className="mt-1 text-sm text-gray-500">
          Save as a draft and continue writing whenever you're ready.
        </p>
      </div>

      <button
        type="button"
        onClick={saveDraft}
        disabled={saving || isPublished}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        <Save size={17} />
        {saving
          ? "Saving..."
          : editId
            ? "Update draft"
            : "Save draft"}
      </button>
    </section>
  );
}