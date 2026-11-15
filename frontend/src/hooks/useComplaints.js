
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { complaintApi, getErrorMessage } from "../api.js";

export default function useComplaints() {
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

  function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    mutation.mutate();
  }

  return {
    showForm,
    setShowForm,
    form,
    error,
    success,
    setSuccess,
    mutation,
    update,
    handleOpenForm,
    handleCloseForm,
    handleSubmit,
  };
}
