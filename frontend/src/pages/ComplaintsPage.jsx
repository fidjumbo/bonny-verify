
import useComplaints from "../hooks/useComplaints.js";

import ComplaintPageHeader from "../components/complaints/ComplaintPageHeader.jsx";
import ComplaintSuccessMessage from "../components/complaints/ComplaintSuccessMessage.jsx";
import ComplaintIntroCard from "../components/complaints/ComplaintIntroCard.jsx";
import ComplaintForm from "../components/complaints/ComplaintForm.jsx";

export default function ComplaintsPage() {
  const {
    showForm,
    form,
    error,
    success,
    setSuccess,
    mutation,
    update,
    handleOpenForm,
    handleCloseForm,
    handleSubmit,
  } = useComplaints();

  return (
    <div className="min-h-full space-y-6 p-2 sm:p-6 lg:p-8">
      {/* Page heading */}
      <ComplaintPageHeader onOpenForm={handleOpenForm} />

      {/* Success message */}
      <ComplaintSuccessMessage
        success={success}
        onDismiss={() => setSuccess("")}
      />

      {/* Intro card */}
      {!showForm && (
        <ComplaintIntroCard onOpenForm={handleOpenForm} />
      )}

      {/* Complaint form */}
      {showForm && (
        <ComplaintForm
          form={form}
          error={error}
          mutation={mutation}
          update={update}
          handleCloseForm={handleCloseForm}
          handleSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
