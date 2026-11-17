
import Notice from "../components/Notice.jsx";

import useCreateOpportunity from "../hooks/useCreateOpportunity.js";

import OpportunityPageHeader from "../components/opportunities/OpportunityPageHeader.jsx";
import OpportunityDetailsForm from "../components/opportunities/OpportunityDetailsForm.jsx";
import ApplicationFormBuilder from "../components/opportunities/ApplicationFormBuilder.jsx";
import ApplicationAttachments from "../components/opportunities/ApplicationAttachments.jsx";
import OpportunityFormActions from "../components/opportunities/OpportunityFormActions.jsx";

export default function CreateOpportunityPage() {
  const {
    categories,
    fieldTypes,
    form,
    error,
    mutation,
    update,
    addField,
    updateField,
    removeField,
    handleSubmit,
  } = useCreateOpportunity();

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10 p-2">
      <OpportunityPageHeader />

      {error && <Notice type="error">{error}</Notice>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Opportunity information */}
        <OpportunityDetailsForm
          form={form}
          update={update}
          categories={categories}
        />

        {/* Custom application form */}
        <ApplicationFormBuilder
          form={form}
          fieldTypes={fieldTypes}
          addField={addField}
          updateField={updateField}
          removeField={removeField}
        />

        {/* Attachments */}
        <ApplicationAttachments
          form={form}
          update={update}
        />

        {/* Actions */}
        <OpportunityFormActions
          isPending={mutation.isPending}
        />
      </form>
    </div>
  );
}
