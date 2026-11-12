
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Send,
  Plus,
  Trash2,
  FileText,
  ClipboardList,
  CalendarDays,
} from "lucide-react";

import {
  opportunityApi,
  getErrorMessage,
} from "../api.js";
import Notice from "../components/Notice.jsx";

const categories = [
  { value: "scholarship", label: "Scholarship" },
  { value: "grant", label: "Grant" },
  { value: "fundraising", label: "Fundraising" },
  { value: "empowerment", label: "Empowerment" },
  { value: "other", label: "Other" },
];

const fieldTypes = [
  { value: "name", label: "Name" },
  { value: "text", label: "Short text" },
  { value: "phone", label: "Phone number" },
  { value: "textarea", label: "Long text" },
  { value: "number", label: "Number" },
  { value: "image", label: "Image upload" },
  { value: "pdf", label: "PDF document upload" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-2 focus:ring-red-50";

const labelClass =
  "mb-2 block text-sm font-semibold text-slate-700";

function createField() {
  return {
    key: `field_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    label: "",
    type: "text",
    required: false,
    options: [],
  };
}

export default function CreateOpportunityPage() {
  const navigate = useNavigate();
  const client = useQueryClient();

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: "",
    category: "scholarship",
    description: "",
    requirements: "",
    deadline: "",
    attachmentsAllowed: true,
    applicationFields: [],
  });

  const mutation = useMutation({
    mutationFn: () => {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        description: form.description.trim(),

        requirements: form.requirements
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean),

        attachmentsAllowed: form.attachmentsAllowed,

        applicationFields: form.applicationFields.map((field) => ({
          key: field.key,
          label: field.label.trim(),
          type: field.type,
          required: field.required,
          options: [],
        })),

        ...(form.deadline
          ? { deadline: new Date(form.deadline).toISOString() }
          : {}),
      };

      return opportunityApi.create(payload);
    },

    onSuccess: () => {
      client.invalidateQueries({ queryKey: ["opportunities"] });
      client.invalidateQueries({ queryKey: ["opportunities", "mine"] });
      navigate("/opportunities");
    },

    onError: (err) => {
      setError(
        getErrorMessage(err, "Unable to create opportunity.")
      );
    },
  });

  function update(event) {
    const { name, value, type, checked } = event.target;

    setForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function addField() {
    setForm((current) => ({
      ...current,
      applicationFields: [
        ...current.applicationFields,
        createField(),
      ],
    }));
  }

  function updateField(index, property, value) {
    setForm((current) => ({
      ...current,
      applicationFields: current.applicationFields.map(
        (field, i) =>
          i === index
            ? { ...field, [property]: value }
            : field
      ),
    }));
  }

  function removeField(index) {
    setForm((current) => ({
      ...current,
      applicationFields: current.applicationFields.filter(
        (_, i) => i !== index
      ),
    }));
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">

      <Link
        to="/opportunities"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-red-600"
      >
        <ArrowLeft size={17} />
        All opportunities
      </Link>

      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-red-600">
          COMMUNITY CONTRIBUTION
        </p>

        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Post an opportunity
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Share a scholarship, grant, fundraiser or empowerment
          programme that can make a difference in your community.
        </p>
      </div>

      {error && <Notice type="error">{error}</Notice>}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          mutation.mutate();
        }}
        className="space-y-6"
      >

        {/* Opportunity information */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

          <div className="flex items-center gap-3 border-b border-slate-100 p-5 sm:p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <FileText size={21} />
            </div>

            <div>
              <h2 className="font-bold text-slate-900">
                Opportunity details
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Tell people what you are offering.
              </p>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-6">

            <div>
              <label className={labelClass}>
                Opportunity title *
              </label>

              <input
                name="title"
                value={form.title}
                onChange={update}
                className={inputClass}
                placeholder="e.g. JAMB registration sponsorship 2027"
                minLength={3}
                maxLength={180}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Opportunity category *
              </label>

              <select
                name="category"
                value={form.category}
                onChange={update}
                className={inputClass}
              >
                {categories.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>
                Description and eligibility *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={update}
                className={`${inputClass} min-h-40 resize-y`}
                placeholder="Explain what you are offering, who qualifies, how people will benefit and any other important information..."
                minLength={10}
                maxLength={12000}
                required
              />

              <p className="mt-2 text-right text-xs text-slate-400">
                {form.description.length}/12000
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Requirements
              </label>

              <textarea
                name="requirements"
                value={form.requirements}
                onChange={update}
                className={`${inputClass} min-h-28 resize-y`}
                placeholder={"One requirement per line\nMust be a Bonny Island resident\nMust be 18 years or older"}
              />

              <p className="mt-2 text-xs text-slate-400">
                Enter each requirement on a separate line.
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Application deadline
              </label>

              <div className="relative">
                <CalendarDays
                  size={17}
                  className="absolute left-4 top-3.5 text-slate-400"
                />

                <input
                  type="date"
                  name="deadline"
                  value={form.deadline}
                  onChange={update}
                  min={new Date().toISOString().split("T")[0]}
                  className={`${inputClass} pl-11`}
                />
              </div>
            </div>

          </div>
        </section>

        {/* Custom application form */}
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
                <div
                  key={field.key}
                  className="rounded-xl border border-slate-200 p-4 sm:p-5"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Question {index + 1}
                    </p>

                    <button
                      type="button"
                      onClick={() => removeField(index)}
                      className="flex items-center gap-1 rounded-lg p-2 text-xs font-medium text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>

                  <div className="space-y-4">

                    <div>
                      <label className={labelClass}>
                        Question / field label *
                      </label>

                      <input
                        value={field.label}
                        onChange={(e) =>
                          updateField(index, "label", e.target.value)
                        }
                        className={inputClass}
                        placeholder="e.g. Applicant's full name"
                        maxLength={120}
                        required
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Response type
                      </label>

                      <select
                        value={field.type}
                        onChange={(e) =>
                          updateField(index, "type", e.target.value)
                        }
                        className={inputClass}
                      >
                        {fieldTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {(field.type === "image" || field.type === "pdf") && (
                      <div className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                        {field.type === "image"
                          ? "Applicants will upload a JPG, PNG or WebP image. Maximum file size: 10MB."
                          : "Applicants will upload a PDF document. Maximum file size: 10MB."}
                      </div>
                    )}

                    <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-600">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) =>
                          updateField(index, "required", e.target.checked)
                        }
                        className="h-4 w-4 accent-red-600"
                      />
                      This question is required
                    </label>

                  </div>
                </div>
              ))
            )}

          </div>
        </section>

        {/* Attachments */}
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

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">

          <Link
            to="/opportunities"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending
              ? "Publishing..."
              : "Publish opportunity"}

            <Send size={16} />
          </button>

        </div>

      </form>
    </div>
  );
}
