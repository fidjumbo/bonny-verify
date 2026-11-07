import { Save } from "lucide-react";

export default function EditProfileActions({
  busy,
  updateMutation,
  handleCancel,
}) {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={handleCancel}
        className="min-h-12 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={busy}
        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Save size={17} />
        {updateMutation.isPending ? "Saving..." : "Save changes"}
      </button>
    </div>
  );
}