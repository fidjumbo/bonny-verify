
export default function ApplicationAttachments({ form, update }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="font-bold text-slate-900">
        Application attachments
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Decide whether applicants can submit supporting documents.
      </p>

      <label className="mt-5 flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          name="attachmentsAllowed"
          checked={form.attachmentsAllowed}
          onChange={update}
          className="mt-1 h-4 w-4 accent-red-600"
        />

        <span>
          <span className="block text-sm font-semibold text-slate-800">
            Allow document attachments
          </span>

          <span className="mt-1 block text-xs text-slate-500">
            Applicants will be able to attach supporting documents
            when applying.
          </span>
        </span>
      </label>
    </section>
  );
}
