
import ComplaintFormHeader from "./ComplaintFormHeader.jsx";
import ComplaintFormFields from "./ComplaintFormFields.jsx";
import ComplaintFormActions from "./ComplaintFormActions.jsx";

export default function ComplaintForm({
  form,
  error,
  mutation,
  update,
  handleCloseForm,
  handleSubmit,
}) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
      >
        <ComplaintFormHeader onClose={handleCloseForm} />

        <ComplaintFormFields
          form={form}
          onUpdate={update}
          error={error}
        />

        <ComplaintFormActions
          isPending={mutation.isPending}
          onClose={handleCloseForm}
        />
      </form>
    </div>
  );
}
