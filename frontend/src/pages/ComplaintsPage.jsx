
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  MessageSquareWarning,
  Plus,
  Building2,
  FileText,
  Send,
  X,
  ShieldCheck,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import { complaintApi, getErrorMessage } from "../api.js";

export default function ComplaintsPage() {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    company: "",
    subject: "",
    description: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const client = useQueryClient();

  const mutation = useMutation({
    mutationFn: () => complaintApi.create(form),

    onSuccess: () => {
      setForm({
        company: "",
        subject: "",
        description: "",
      });

      setShowForm(false);
      setError("");
      setSuccess("Your complaint has been submitted successfully.");

      client.invalidateQueries({
        queryKey: ["job-office-complaints"],
      });

      client.invalidateQueries({
        queryKey: ["my-complaints"],
      });
    },

    onError: (err) => {
      setError(
        getErrorMessage(err, "Unable to submit your complaint.")
      );
    },
  });

  function update(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleOpenForm() {
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function handleCloseForm() {
    setShowForm(false);
    setError("");
    mutation.reset();
  }

  return (
    <div className="min-h-full space-y-6 p-4 sm:p-6 lg:p-8">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="h-1 w-7 rounded-full bg-red-600" />

            <p className="text-xs font-bold uppercase tracking-[0.18em] text-red-600">
              Workplace Support
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Workplace complaints
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">
            Have a concern about your workplace or the job application
            process? Send your complaint to the Job Office.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenForm}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100"
        >
          <Plus size={18} />
          Submit complaint
        </button>
      </div>

      {/* Success message */}
      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
          <CheckCircle2
            size={20}
            className="mt-0.5 shrink-0 text-green-600"
          />

          <div className="flex-1">
            <p className="text-sm font-semibold">
              Complaint submitted
            </p>

            <p className="mt-1 text-sm">{success}</p>
          </div>

          <button
            type="button"
            onClick={() => setSuccess("")}
            className="rounded-lg p-1 text-green-700 hover:bg-green-100"
            aria-label="Dismiss success message"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Intro card */}
      {!showForm && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="grid gap-0 md:grid-cols-[1fr_auto]">
            <div className="p-6 sm:p-8">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <MessageSquareWarning size={24} />
              </div>

              <h2 className="text-lg font-bold text-slate-900">
                Your concerns matter
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                Use this section to report workplace concerns, issues
                with job applications, or other matters that require
                the attention of the Job Office. Provide clear details
                so the manager can understand your complaint.
              </p>

              <button
                type="button"
                onClick={handleOpenForm}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
              >
                <Plus size={17} />
                Write a complaint
              </button>
            </div>

            <div className="flex items-center justify-center border-t border-slate-100 bg-slate-50 p-6 md:border-l md:border-t-0 md:px-10">
              <div className="max-w-[190px] text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-red-600 shadow-sm ring-1 ring-slate-200">
                  <ShieldCheck size={27} />
                </div>

                <p className="mt-3 text-sm font-semibold text-slate-800">
                  Job Office Support
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Your complaint will be sent to the authorized
                  manager for review.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Complaint form */}
      {showForm && (
        <div className="mx-auto w-full max-w-3xl">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setError("");
              setSuccess("");
              mutation.mutate();
            }}
            className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          >
            {/* Form header */}
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 bg-slate-50/70 px-5 py-5 sm:px-7">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                  <MessageSquareWarning size={22} />
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Complaint details
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Explain your concern clearly.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseForm}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                aria-label="Close complaint form"
              >
                <X size={19} />
              </button>
            </div>

            {/* Form fields */}
            <div className="space-y-5 p-5 sm:p-7">
              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              {/* Company */}
              <div>
                <label
                  htmlFor="company"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Company / workplace
                  <span className="ml-1 text-red-600">*</span>
                </label>

                <div className="relative">
                  <Building2
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="company"
                    name="company"
                    value={form.company}
                    onChange={update}
                    required
                    minLength={2}
                    maxLength={160}
                    placeholder="Enter company or workplace name"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </div>
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Complaint subject
                  <span className="ml-1 text-red-600">*</span>
                </label>

                <div className="relative">
                  <FileText
                    size={18}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="subject"
                    name="subject"
                    value={form.subject}
                    onChange={update}
                    required
                    minLength={3}
                    maxLength={180}
                    placeholder="Briefly describe the issue"
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="description"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full complaint
                  <span className="ml-1 text-red-600">*</span>
                </label>

                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={update}
                  required
                  minLength={10}
                  maxLength={12000}
                  rows={7}
                  placeholder="Explain what happened, when it happened, and any details that may help the Job Office understand your complaint..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-4 focus:ring-red-50"
                />

                <div className="mt-2 flex justify-end">
                  <span className="text-xs text-slate-400">
                    {form.description.length.toLocaleString()} / 12,000
                    characters
                  </span>
                </div>
              </div>

              {/* Note */}
              <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                <p className="text-xs leading-5 text-slate-500">
                  Please provide accurate information. Your complaint
                  will be associated with your account and sent to the
                  Job Office manager.
                </p>
              </div>
            </div>

            {/* Form actions */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-7">
              <button
                type="button"
                onClick={handleCloseForm}
                disabled={mutation.isPending}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-4 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Send complaint
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
