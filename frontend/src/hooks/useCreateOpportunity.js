
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import {
  opportunityApi,
  getErrorMessage,
} from "../api.js";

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

function createField() {
  return {
    key: `field_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    label: "",
    type: "text",
    required: false,
    options: [],
  };
}

export default function useCreateOpportunity() {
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

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    mutation.mutate();
  }

  return {
    categories,
    fieldTypes,
    form,
    error,
    setError,
    mutation,
    update,
    addField,
    updateField,
    removeField,
    handleSubmit,
  };
}
