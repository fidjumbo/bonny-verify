import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  Search,
  MessageSquareWarning,
  Filter,
  RefreshCw,
} from "lucide-react";

import { complaintApi, unwrapData, getErrorMessage } from "../../api.js";
import Avatar from "../Avatar.jsx";

const complaintStatuses = [
  { label: "All", value: "All" },
  { label: "Submitted", value: "submitted" },
  { label: "Under Review", value: "under_review" },
  { label: "Action Required", value: "action_required" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
];

function getReporterName(reporter) {
  if (!reporter) return "Unknown user";

  return (
    [
      reporter.firstName,
      reporter.middleName,
      reporter.surname,
    ]
      .filter(Boolean)
      .join(" ") ||
    reporter.fullName ||
    reporter.name ||
    "Unknown user"
  );
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function getStatusClass(status) {
  switch (status) {
    case "submitted":
      return "bg-blue-50 text-blue-700";

    case "under_review":
      return "bg-amber-50 text-amber-700";

    case "action_required":
      return "bg-orange-50 text-orange-700";

    case "resolved":
      return "bg-green-50 text-green-700";

    case "closed":
      return "bg-slate-100 text-slate-600";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

export default function JobOfficeComplaintsSection() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const query = useQuery({
    queryKey: ["job-office-complaints"],
    queryFn: () =>
      complaintApi.list({
        page: 1,
        limit: 100,
      }),
  });

  const body = unwrapData(query.data);

  const complaints = Array.isArray(body)
    ? body
    : body?.items || body?.complaints || body?.data || [];

  const filteredComplaints = useMemo(() => {
    const searchText = search.trim().toLowerCase();

    return complaints.filter((complaint) => {
      const reporterName = getReporterName(complaint.reporter);

      const matchesSearch =
        !searchText ||
        [
          complaint.subject,
          complaint.company,
          complaint.description,
          reporterName,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(searchText)
          );

      const matchesStatus =
        status === "All" || complaint.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [complaints, search, status]);

  return (
    <div className="space-y-5 p-4 sm:p-6">
      {/* Search and filters */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search complaints..."
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />
        </div>

        <div className="relative">
          <Filter
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <select
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-9 pr-8 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100 sm:w-52"
          >
            {complaintStatuses.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading */}
      {query.isLoading && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
          <RefreshCw size={18} className="animate-spin" />
          Loading complaints...
        </div>
      )}

      {/* Error */}
      {query.isError && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {getErrorMessage(
            query.error,
            "Unable to load complaints."
          )}

          <button
            type="button"
            onClick={() => query.refetch()}
            className="ml-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Empty state */}
      {!query.isLoading &&
        !query.isError &&
        filteredComplaints.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <MessageSquareWarning size={25} />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              {complaints.length === 0
                ? "No complaints yet"
                : "No matching complaints"}
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {complaints.length === 0
                ? "Complaints submitted by users will appear here."
                : "Try changing your search or status filter."}
            </p>
          </div>
        )}

      {/* Complaint cards */}
      {!query.isLoading &&
        !query.isError &&
        filteredComplaints.length > 0 && (
          <div className="space-y-4">
            {filteredComplaints.map((complaint) => {
              const reporter = complaint.reporter;
              const reporterName = getReporterName(reporter);

              return (
                <article
                  key={complaint._id || complaint.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  {/* Reporter */}
                  <div className="flex items-start gap-3">
                    <Avatar
                      user={reporter}
                      size="md"
                      showName={false}
                    />

                    <div className="min-w-0 flex-1">
                      <Link
  to={
    reporter?._id || reporter?.id
      ? `/profile/${reporter._id || reporter.id}`
      : "#"
  }
  className="block w-fit max-w-full truncate text-sm font-semibold text-slate-900 transition hover:text-red-600 hover:underline"
>
  {reporterName}
</Link>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDate(complaint.createdAt)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusClass(
                        complaint.status
                      )}`}
                    >
                      {String(
                        complaint.status || "submitted"
                      ).replaceAll("_", " ")}
                    </span>
                  </div>

                  {/* Complaint content */}
                  <div className="mt-4">
                    <h4 className="text-base font-bold text-slate-900">
                      {complaint.subject}
                    </h4>

                    <p className="mt-1 text-sm font-medium text-slate-600">
                      {complaint.company || "Workplace"}
                    </p>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                      {complaint.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
    </div>
  );
}