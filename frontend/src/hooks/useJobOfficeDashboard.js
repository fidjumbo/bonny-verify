
import { useCallback, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  jobOfficeApi,
  userApi,
  unwrapData,
  getErrorMessage,
} from "../api.js";

function getPeople(response) {
  const data = unwrapData(response);

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.people)) return data.people;

  return [];
}

function getTotal(response, people) {
  const body = response?.data;

  return (
    body?.total ??
    body?.data?.total ??
    body?.pagination?.total ??
    people.length
  );
}

export default function useJobOfficeDashboard() {
  const [activeSection, setActiveSection] = useState("employed");
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [updatingUserId, setUpdatingUserId] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [jobType, setJobType] = useState("");
  const [indigeneOnly, setIndigeneOnly] = useState(false);

  const limit = 20;

  const lookupsQuery = useQuery({
    queryKey: ["user-lookups"],
    queryFn: () => userApi.lookups(),
  });

  const lookupResponse = unwrapData(lookupsQuery.data);
  const availableJobTypes = lookupResponse?.jobTypes || [];

  const loadPeople = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        page,
        limit,
        q: search.trim() || undefined,
        jobType: jobType || undefined,
        indigeneStatus: indigeneOnly ? "indigene" : undefined,
      };

      const response =
        activeSection === "employed"
          ? await jobOfficeApi.employedPeople(params)
          : await jobOfficeApi.unemployedPeople(params);

      const data = getPeople(response);

      setPeople(data);
      setTotal(getTotal(response, data));
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to load people. Please try again."
        )
      );
    } finally {
      setLoading(false);
    }
  }, [activeSection, page, search, jobType, indigeneOnly]);

  useEffect(() => {
    if (["employed", "unemployed"].includes(activeSection)) {
      loadPeople();
    }
  }, [activeSection, loadPeople]);

  function handleSearchChange(event) {
    setSearch(event.target.value);
    setPage(1);
  }

  function handleJobTypeChange(value) {
    setJobType(value);
    setPage(1);
  }

  function handleIndigeneChange(value) {
    setIndigeneOnly(value);
    setPage(1);
  }

  async function handleEmploymentStatusChange(person, newStatus) {
    if (person.employmentStatus === newStatus) return;

    const personName = [
      person.firstName,
      person.middleName,
      person.surname,
    ]
      .filter(Boolean)
      .join(" ");

    const confirmed = window.confirm(
      `Change ${personName}'s employment status to ${newStatus.replace(
        "-",
        " "
      )}?`
    );

    if (!confirmed) return;

    setUpdatingUserId(person._id);
    setError("");
    setSuccessMessage("");

    try {
      await jobOfficeApi.updateEmploymentStatus(person._id, newStatus);

      setSuccessMessage(
        `${personName}'s employment status has been updated.`
      );

      await loadPeople();
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Unable to update employment status. Please try again."
        )
      );
    } finally {
      setUpdatingUserId("");
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    activeSection,
    setActiveSection,
    people,
    loading,
    error,
    search,
    page,
    setPage,
    total,
    updatingUserId,
    successMessage,
    loadPeople,
    handleSearchChange,
    handleEmploymentStatusChange,
    totalPages,
    availableJobTypes,
    lookupsQuery,
    jobType,
    handleJobTypeChange,
    indigeneOnly,
    handleIndigeneChange,
  };
}
