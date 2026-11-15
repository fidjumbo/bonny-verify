
import { ClipboardList, Plus } from "lucide-react";
import ApplicationQuestionCard from "./ApplicationQuestionCard.jsx";

export default function ApplicationFormBuilder({
  form,
  fieldTypes,
  addField,
  updateField,
  removeField,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <ClipboardList size={21} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Application form
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Choose the information applicants must provide.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={addField}
          disabled={form.applicationFields.length >= 30}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          <Plus size={17} />
          Add question
        </button>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {form.applicationFields.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
            <ClipboardList
              size={28}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No application questions yet
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Add questions such as full name, phone number,
              passport photograph, certificates and other information.
            </p>
          </div>
        ) : (
          form.applicationFields.map((field, index) => (
            <ApplicationQuestionCard
              key={field.key}
              field={field}
              index={index}
              fieldTypes={fieldTypes}
              updateField={updateField}
              removeField={removeField}
            />
          ))
        )}
      </div>
    </section>
  );
}
