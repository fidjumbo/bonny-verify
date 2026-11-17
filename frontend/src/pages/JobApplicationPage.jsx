
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  BriefcaseBusiness,
  FileText,
  LoaderCircle,
  UploadCloud,
} from "lucide-react";

import {
  jobApi,
  userApi,
  unwrapData,
  getErrorMessage,
} from "../api";
import Loading from "../components/Loading";
import Notice from "../components/Notice";

const allowedCVTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export default function JobApplicationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [selectedCV, setSelectedCV] = useState(null);
  const [jobTypes, setJobTypes] = useState([]);
  const [formError, setFormError] = useState("");

  const lookupsQuery = useQuery({
    queryKey: ["lookups"],
    queryFn: async () => unwrapData(await userApi.lookups()),
  });

  function handleJobTypeChange(jobTypeId, checked) {
  setJobTypes((current) =>
    checked
      ? [...new Set([...current, jobTypeId])]
      : current.filter((id) => id !== jobTypeId)
  );
}

  const uploadMutation = useMutation({
    mutationFn: (file) => userApi.uploadCV(file),
  });

  const applicationMutation = useMutation({
    mutationFn: (payload) =>
      jobApi.createJobOfficeApplication(payload),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["my-applications"],
      });

      navigate("/jobs/my-applications");
    },
  });

  const lookupData = lookupsQuery.data;

  const availableJobTypes =
    lookupData?.jobTypes ||
    lookupData?.jobTypesList ||
    lookupData?.lookups?.jobTypes ||
    [];

  function handleCVChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!allowedCVTypes.includes(file.type)) {
      setFormError("Please select a PDF, DOC or DOCX file.");
      event.target.value = "";
      setSelectedCV(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFormError("Your CV must not exceed 10MB.");
      event.target.value = "";
      setSelectedCV(null);
      return;
    }

    setFormError("");
    setSelectedCV(file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    if (jobTypes.length === 0) {
      setFormError("Please select the job type you are applying for.");
      return;
    }

    if (!selectedCV) {
      setFormError("Please choose your CV first.");
      return;
    }

    try {
      const uploadResponse =
        await uploadMutation.mutateAsync(selectedCV);

      const uploadedCV = unwrapData(uploadResponse);

      if (!uploadedCV?.cvUrl) {
        setFormError(
          "CV upload completed, but no CV link was returned."
        );
        return;
      }

      await applicationMutation.mutateAsync({
        cvUrl: uploadedCV.cvUrl,
        jobTypes,
      });
    } catch (error) {
      setFormError(
        getErrorMessage(
          error,
          "Unable to submit your application."
        )
      );
    }
  }

  const isSubmitting =
    uploadMutation.isPending ||
    applicationMutation.isPending;

  if (lookupsQuery.isLoading) {
    return <Loading />;
  }

  if (lookupsQuery.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Notice
          type="error"
          message={getErrorMessage(
            lookupsQuery.error,
            "Unable to load job types."
          )}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen p-2 bg-slate-50 pb-12">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
        <Link
          to="/jobs"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-red-600"
        >
          <ArrowLeft size={18} />
          Back to jobs
        </Link>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-5 py-6 sm:px-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <BriefcaseBusiness size={24} />
            </div>

            <p className="text-sm font-semibold uppercase tracking-wide text-red-600">
              Job Office application
            </p>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Apply for a job
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Select your job type and upload your CV to apply.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-6 px-5 py-6 sm:px-8"
          >
           <div>
  <p className="mb-3 text-sm font-medium text-gray-700">
    Select preferred job types
  </p>

  {lookupsQuery.isLoading ? (
    <p className="text-sm text-gray-500">Loading job types...</p>
  ) : lookupsQuery.isError ? (
    <p className="text-sm text-red-600">
      Unable to load job types. Please try again.
    </p>
  ) : (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {availableJobTypes.map((job) => (
        <label
          key={job._id}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-gray-200 p-3 text-sm text-gray-700 hover:border-red-300 hover:bg-red-50"
        >
          <input
            type="checkbox"
            checked={jobTypes.includes(job._id)}
            onChange={(event) =>
              handleJobTypeChange(job._id, event.target.checked)
            }
            className="h-4 w-4 accent-red-600"
          />
          {job.name}
        </label>
      ))}
    </div>
  )}
</div>

            <div>
              <label
                htmlFor="cvFile"
                className="mb-2 block text-sm font-semibold text-slate-800"
              >
                Upload CV <span className="text-red-600">*</span>
              </label>

              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 sm:p-6">
                <div className="flex flex-col items-center text-center">
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-red-600 shadow-sm">
                    <FileText size={24} />
                  </div>

                  <h3 className="font-semibold text-slate-800">
                    Choose your CV from your device
                  </h3>

                  <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">
                    Select a PDF, DOC or DOCX file from your phone or computer.
                  </p>
                </div>

                <input
                  id="cvFile"
                  name="cvFile"
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  onChange={handleCVChange}
                  disabled={isSubmitting}
                  className="mt-5 block w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-700 file:mr-4 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2 file:font-semibold file:text-red-700 hover:file:bg-red-100"
                />

                {selectedCV && (
                  <p className="mt-3 text-sm text-slate-600">
                    Selected file:{" "}
                    <strong className="break-all">
                      {selectedCV.name}
                    </strong>
                  </p>
                )}
              </div>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                Accepted formats: PDF, DOC and DOCX. Maximum size: 10MB.
              </p>
            </div>

            {formError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            {applicationMutation.isError && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {getErrorMessage(applicationMutation.error)}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
              <Link
                to="/jobs"
                className="inline-flex items-center justify-center rounded-xl border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <LoaderCircle
                      className="animate-spin"
                      size={18}
                    />
                    {uploadMutation.isPending
                      ? "Uploading CV..."
                      : "Submitting..."}
                  </>
                ) : (
                  <>
                    <UploadCloud size={18} />
                    Submit application
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
