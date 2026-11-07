import { Link } from "react-router-dom";
import { ArrowLeft, Camera, Save, UserRound } from "lucide-react";
import EditProfilePicture from "../components/edit-profile/EditProfilePicture.jsx";
import EditPersonalInformation from "../components/edit-profile/EditPersonalInformation.jsx";
import EditEmployment from "../components/edit-profile/EditEmployment.jsx";
import EditCV from "../components/edit-profile/EditCV.jsx";
import EditProfileActions from "../components/edit-profile/EditProfileActions.jsx";
import EditCertifications from "../components/edit-profile/EditCertifications.jsx";
import useEditProfile from "../hooks/useEditProfile.js";

import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";


export default function EditProfilePage() {
  const {
    navigate,
    form,
    setForm,
    selectedPicture,
    selectedCV,
    preview,
    message,
    query,
    lookupsQuery,
    availableJobTypes,
    profile,
    updateMutation,
    pictureMutation,
    cvMutation,
    busy,
    handleChange,
    handlePictureChange,
    handlePictureUpload,
    handleCVChange,
    handleCVUpload,
    handleSubmit,
    qualifications,
handleQualificationChange,
handleAddQualification,
handleRemoveQualification,
  } = useEditProfile();

  if (query.isLoading) {
    return <Loading label="Loading your profile..." />;
  }

  if (query.isError || !profile) {
    return (
      <Notice type="error">
        Unable to load your profile. Please try again.
      </Notice>
    );
  }

  return (
    <div className="mx-auto w-full p-1 max-w-4xl space-y-6 pb-8">
      <PageHeader
        eyebrow="YOUR ACCOUNT"
        title="Edit profile"
        description="Update your personal information and profile picture."
        action={
          <Link
            to="/profile"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            <ArrowLeft size={17} />
            Back to profile
          </Link>
        }
      />

      {message && (
        <Notice
          type={
            message.toLowerCase().includes("successfully")
              ? "success"
              : "error"
          }
        >
          {message}
        </Notice>
      )}

      {/* Profile picture */}
       <EditProfilePicture
  preview={preview}
  selectedPicture={selectedPicture}
  busy={busy}
  pictureMutation={pictureMutation}
  handlePictureChange={handlePictureChange}
  handlePictureUpload={handlePictureUpload}
/>

     
      <form
        onSubmit={handleSubmit}
        className="space-y-6"
      >
         {/* Personal information */}
        <EditPersonalInformation
  form={form}
  handleChange={handleChange}
/>

        {/* Employment and preferred job types */}
         <EditEmployment
  form={form}
  handleChange={handleChange}
  availableJobTypes={availableJobTypes}
  lookupsQuery={lookupsQuery}
  setForm={setForm}
/>

{/* Certifications / Qualifications */}
<EditCertifications
  qualifications={qualifications}
  onChange={handleQualificationChange}
  onAdd={handleAddQualification}
  onRemove={handleRemoveQualification}
/>


{/* CV upload */}
 <EditCV
  profile={profile}
  selectedCV={selectedCV}
  busy={busy}
  cvMutation={cvMutation}
  handleCVChange={handleCVChange}
  handleCVUpload={handleCVUpload}
/>


       <EditProfileActions
  busy={busy}
  updateMutation={updateMutation}
  handleCancel={() => navigate("/profile")}
/>
      </form>
    </div>
  );
}