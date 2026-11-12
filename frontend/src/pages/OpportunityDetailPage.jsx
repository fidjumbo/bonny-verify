
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  MapPin,
  Users,
  CheckCircle2,
  UserRound,
  Eye,
  X,
  Upload,
  FileText,
  Send,
} from "lucide-react";

import {
  opportunityApi,
  unwrapData,
  getErrorMessage,
} from "../api.js";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-50";

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const client = useQueryClient();

  const [activeTab, setActiveTab] = useState("all");
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [answers, setAnswers] = useState({});
  const [files, setFiles] = useState({});
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const query = useQuery({
    queryKey: ["opportunity", id],
    queryFn: () => opportunityApi.detail(id),
  });

  const detailData = unwrapData(query.data);
  const item = detailData?.opportunity || detailData;
  const isCreator = Boolean(detailData?.isCreator);

  const applicationsQuery = useQuery({
    queryKey: ["opportunity-applications", id],
    queryFn: () =>
      opportunityApi.applications(id, {
        page: 1,
        limit: 100,
        status: "all",
      }),
    enabled: Boolean(item && isCreator),
  });

  const applicationData = unwrapData(applicationsQuery.data);

  const applicants = Array.isArray(applicationData)
    ? applicationData
    : applicationData?.items ||
      applicationData?.applications ||
      applicationData?.results ||
      [];

  const acceptedApplicants = applicants.filter(
    (application) => application.status === "accepted"
  );

  const displayedApplicants =
    activeTab === "accepted" ? acceptedApplicants : applicants;

  const applicationFields = item?.applicationFields || [];

  const applyMutation = useMutation({
    mutationFn: (payload) => opportunityApi.apply(id, payload),

    onSuccess: () => {
      setAnswers({});
      setFiles({});
      setError("");
      setSuccess("Your application has been submitted successfully.");

      client.invalidateQueries({
        queryKey: ["opportunity-applications", id],
      });
    },

    onError: (err) => {
      setError(
        getErrorMessage(err, "Unable to submit your application.")
      );
    },
  });

  const acceptMutation = useMutation({
    mutationFn: (applicationId) =>
      opportunityApi.acceptApplicant(applicationId),

    onSuccess: () => {
      setSelectedApplicant(null);
      setError("");

      client.invalidateQueries({
        queryKey: ["opportunity-applications", id],
      });
    },

    onError: (err) => {
      setError(
        getErrorMessage(err, "Unable to accept this applicant.")
      );
    },
  });

  function updateAnswer(key, value) {
    setAnswers((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function updateFile(key, file) {
    setFiles((current) => ({
      ...current,
      [key]: file,
    }));
  }

  function submitApplication(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    for (const field of applicationFields) {
      const value = answers[field.key];
      const file = files[field.key];

      if (
        field.required &&
        ["image", "pdf"].includes(field.type) &&
        !file
      ) {
        setError(`Please upload: ${field.label}`);
        return;
      }

      if (
        field.required &&
        !["image", "pdf"].includes(field.type) &&
        (value === undefined || value === null || value === "")
      ) {
        setError(`Please complete: ${field.label}`);
        return;
      }

      if (field.type === "image" && file && !file.type.startsWith("image/")) {
        setError(`${field.label} must be an image.`);
        return;
      }

      if (field.type === "pdf" && file && file.type !== "application/pdf") {
        setError(`${field.label} must be a PDF document.`);
        return;
      }
    }

    const formData = new FormData();

    formData.append("answers", JSON.stringify(answers));

    Object.entries(files).forEach(([key, file]) => {
      if (file) {
        formData.append(key, file);
      }
    });

    applyMutation.mutate(formData);
  }

  if (query.isLoading) {
    return <Loading label="Loading opportunity..." />;
  }

  if (query.isError) {
    return (
      <Notice type="error">
        {getErrorMessage(query.error, "Unable to load opportunity.")}
      </Notice>
    );
  }

  if (!item) {
    return <Notice type="error">Opportunity not found.</Notice>;
  }

  const applicant = selectedApplicant?.applicant;

  const applicantName = applicant
    ? `${applicant.firstName || ""} ${applicant.surname || ""}`.trim()
    : "Applicant";

  return (
    <div className="w-full space-y-6 pb-8">

      <Link
        to="/opportunities"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-600"
      >
        <ArrowLeft size={17} />
        All opportunities
      </Link>

      {/* Opportunity information */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {(item.imageUrl || item.image) && (
          <img
            src={item.imageUrl || item.image}
            alt={item.title}
            className="h-52 w-full object-cover sm:h-72"
          />
        )}

        <div className="space-y-5 p-5 sm:p-7">
          <span className="inline-flex rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold capitalize text-red-600">
            {item.category || "Opportunity"}
          </span>

          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              {item.title}
            </h1>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {item.description}
            </p>
          </div>

          {item.requirements?.length > 0 && (
            <div>
              <h3 className="mb-2 font-semibold text-slate-900">
                Requirements
              </h3>

              <ul className="list-inside list-disc space-y-2 text-sm text-slate-600">
                {item.requirements.map((requirement, index) => (
                  <li key={index}>{requirement}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap gap-5 border-t border-slate-100 pt-5">
            <span className="flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={17} />
              {item.address || item.location || "Bonny Island"}
            </span>

            {item.deadline && (
              <span className="flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={17} />
                Deadline: {new Date(item.deadline).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Creator dashboard */}
      {isCreator ? (
        <section className="space-y-5">

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">All applicants</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {applicants.length}
              </h2>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Accepted</p>
              <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                {acceptedApplicants.length}
              </h2>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

            <div className="flex gap-6 overflow-x-auto border-b border-slate-200 px-5">
              <button
                onClick={() => setActiveTab("all")}
                className={`shrink-0 border-b-2 py-4 text-sm font-semibold ${
                  activeTab === "all"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500"
                }`}
              >
                All Applicants ({applicants.length})
              </button>

              <button
                onClick={() => setActiveTab("accepted")}
                className={`shrink-0 border-b-2 py-4 text-sm font-semibold ${
                  activeTab === "accepted"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500"
                }`}
              >
                Accepted ({acceptedApplicants.length})
              </button>
            </div>

            {error && (
              <div className="p-4">
                <Notice type="error">{error}</Notice>
              </div>
            )}

            {applicationsQuery.isLoading ? (
              <div className="p-8">
                <Loading label="Loading applicants..." />
              </div>
            ) : applicationsQuery.isError ? (
              <div className="p-5">
                <Notice type="error">
                  {getErrorMessage(
                    applicationsQuery.error,
                    "Unable to load applicants."
                  )}
                </Notice>
              </div>
            ) : displayedApplicants.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <Users
                  size={30}
                  className="mx-auto mb-3 text-slate-300"
                />
                <h3 className="font-semibold text-slate-800">
                  No applicants yet
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Applications will appear here when people apply.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {displayedApplicants.map((application) => {
                  const person = application.applicant;

                  const name = person
                    ? `${person.firstName || ""} ${person.surname || ""}`.trim()
                    : "Unknown applicant";

                  return (
                    <div
                      key={application._id}
                      className="flex items-center gap-3 p-4 sm:p-5"
                    >
                      {person?.profilePictureUrl ? (
                        <img
                          src={person.profilePictureUrl}
                          alt=""
                          className="h-12 w-12 shrink-0 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                          <UserRound size={22} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-slate-900">
                          {name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Applied{" "}
                          {new Date(application.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {application.status === "accepted" && (
                        <span className="hidden items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:inline-flex">
                          <CheckCircle2 size={14} />
                          Accepted
                        </span>
                      )}

                      <button
                        onClick={() => setSelectedApplicant(application)}
                        className="flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:border-red-200 hover:text-red-600"
                      >
                        <Eye size={15} />
                        Details
                      </button>

                      {application.status !== "accepted" &&
                        activeTab === "all" && (
                          <button
                            onClick={() =>
                              acceptMutation.mutate(application._id)
                            }
                            disabled={acceptMutation.isPending}
                            className="shrink-0 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Accept
                          </button>
                        )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ) : (
        /* Applicant application form */
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

          <div className="border-b border-slate-100 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-slate-900">
              Application form
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Complete the information requested by the opportunity creator.
              Fields marked with * are required.
            </p>
          </div>

          {success && (
            <div className="p-5">
              <Notice type="success">{success}</Notice>
            </div>
          )}

          {error && (
            <div className="p-5">
              <Notice type="error">{error}</Notice>
            </div>
          )}

          <form onSubmit={submitApplication} className="space-y-5 p-5 sm:p-6">

            {applicationFields.length === 0 ? (
              <div className="rounded-xl bg-slate-50 p-6 text-center">
                <FileText
                  size={28}
                  className="mx-auto text-slate-300"
                />
                <p className="mt-3 text-sm text-slate-500">
                  The creator has not added any application questions yet.
                </p>
              </div>
            ) : (
              applicationFields.map((field) => (
                <div key={field.key}>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    {field.label}
                    {field.required && (
                      <span className="ml-1 text-red-600">*</span>
                    )}
                  </label>

                  {["name", "text", "phone"].includes(field.type) && (
                    <input
                      type={field.type === "phone" ? "tel" : "text"}
                      value={answers[field.key] || ""}
                      onChange={(e) =>
                        updateAnswer(field.key, e.target.value)
                      }
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className={inputClass}
                      required={field.required}
                    />
                  )}

                  {field.type === "textarea" && (
                    <textarea
                      value={answers[field.key] || ""}
                      onChange={(e) =>
                        updateAnswer(field.key, e.target.value)
                      }
                      placeholder={`Enter ${field.label.toLowerCase()}`}
                      className={`${inputClass} min-h-28 resize-y`}
                      required={field.required}
                    />
                  )}

                  {field.type === "number" && (
                    <input
                      type="number"
                      value={answers[field.key] ?? ""}
                      onChange={(e) =>
                        updateAnswer(
                          field.key,
                          e.target.value === ""
                            ? ""
                            : Number(e.target.value)
                        )
                      }
                      className={inputClass}
                      required={field.required}
                    />
                  )}

                  {field.type === "image" && (
                    <div className="rounded-xl border border-dashed border-slate-300 p-4">
                      <label className="flex cursor-pointer items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                          <Upload size={20} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-700">
                            Choose image
                          </p>
                          <p className="text-xs text-slate-400">
                            JPG, PNG or WebP · Maximum 10MB
                          </p>
                        </div>

                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          required={field.required && !files[field.key]}
                          onChange={(e) =>
                            updateFile(
                              field.key,
                              e.target.files?.[0] || null
                            )
                          }
                        />
                      </label>

                      {files[field.key] && (
                        <p className="mt-3 break-all text-xs font-medium text-emerald-700">
                          Selected: {files[field.key].name}
                        </p>
                      )}
                    </div>
                  )}

                  {field.type === "pdf" && (
                    <div className="rounded-xl border border-dashed border-slate-300 p-4">
                      <label className="flex cursor-pointer items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
                          <FileText size={20} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-slate-700">
                            Choose PDF document
                          </p>
                          <p className="text-xs text-slate-400">
                            PDF only · Maximum 10MB
                          </p>
                        </div>

                        <input
                          type="file"
                          accept="application/pdf"
                          className="hidden"
                          required={field.required && !files[field.key]}
                          onChange={(e) =>
                            updateFile(
                              field.key,
                              e.target.files?.[0] || null
                            )
                          }
                        />
                      </label>

                      {files[field.key] && (
                        <p className="mt-3 break-all text-xs font-medium text-emerald-700">
                          Selected: {files[field.key].name}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}

            {applicationFields.length > 0 && (
              <div className="border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={applyMutation.isPending || success !== ""}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {applyMutation.isPending
                    ? "Submitting application..."
                    : success
                      ? "Application submitted"
                      : "Submit application"}

                  <Send size={17} />
                </button>
              </div>
            )}
          </form>
        </section>
      )}

      {/* Applicant details modal */}
      {selectedApplicant && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedApplicant(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-7"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Applicant details
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Submitted application information
                </p>
              </div>

              <button
                onClick={() => setSelectedApplicant(null)}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 flex items-center gap-4">
              {applicant?.profilePictureUrl ? (
                <img
                  src={applicant.profilePictureUrl}
                  alt=""
                  className="h-14 w-14 rounded-full object-cover"
                />
              ) : (
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
                  <UserRound size={25} />
                </div>
              )}

              <div>
                <h3 className="font-bold text-slate-900">
                  {applicantName}
                </h3>
                <p className="text-sm text-slate-500">
                  {applicant?.email || ""}
                </p>
                <p className="text-sm text-slate-500">
                  {applicant?.phone || ""}
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <h3 className="font-semibold text-slate-900">
                Submitted answers
              </h3>

              {Object.entries(selectedApplicant.answers || {}).length === 0 ? (
                <p className="text-sm text-slate-500">
                  No additional answers submitted.
                </p>
              ) : (
                Object.entries(selectedApplicant.answers || {}).map(
                  ([key, value]) => (
                    <div
                      key={key}
                      className="rounded-xl bg-slate-50 p-4"
                    >
                      <p className="text-xs font-semibold capitalize text-slate-500">
                        {applicationFields.find((f) => f.key === key)?.label ||
                          key.replace(/_/g, " ")}
                      </p>

                      {value && typeof value === "object" && value.bucket ? (
                        <p className="mt-2 text-sm text-slate-700">
                          {value.originalName || "Uploaded document"}
                          {value.url && (
                            <>
                              {" "}
                              <a
                                href={value.url}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-red-600"
                              >
                                View file
                              </a>
                            </>
                          )}
                          {!value.url && (
                            <span className="block text-xs text-slate-500">
                              Private document stored securely. Authorized document viewing will be connected next.
                            </span>
                          )}
                        </p>
                      ) : (
                        <p className="mt-2 break-words text-sm text-slate-900">
                          {typeof value === "object"
                            ? JSON.stringify(value)
                            : String(value ?? "-")}
                        </p>
                      )}
                    </div>
                  )
                )
              )}
            </div>

            {selectedApplicant.status !== "accepted" && (
              <button
                onClick={() =>
                  acceptMutation.mutate(selectedApplicant._id)
                }
                disabled={acceptMutation.isPending}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                <CheckCircle2 size={17} />
                {acceptMutation.isPending
                  ? "Accepting..."
                  : "Accept applicant"}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
