
import { RefreshCw, Search, Users } from "lucide-react";

import JobOfficePeopleTable from "./JobOfficePeopleTable.jsx";

export default function JobOfficePeopleSection({
  activeSection,
  people,
  loading,
  error,
  search,
  page,
  total,
  totalPages,
  updatingUserId,
  successMessage,
  loadPeople,
  handleSearchChange,
  setPage,
  handleEmploymentStatusChange,
  availableJobTypes,
lookupsQuery,
jobType,
handleJobTypeChange,
indigeneOnly,
handleIndigeneChange,
}) {
  return (
    <div>
      <div className="border-b border-slate-100 p-4 sm:px-6">
        <div className="relative max-w-md">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search name, email, or phone..."
            className="h-11 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
          />

          
<div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      Job Type
    </label>

    <select
      value={jobType}
      onChange={(event) => handleJobTypeChange(event.target.value)}
      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
    >
      <option value="">All job types</option>

      {lookupsQuery.isLoading ? (
        <option disabled>Loading job types...</option>
      ) : (
        availableJobTypes.map((job) => (
          <option key={job._id} value={job._id}>
            {job.name}
          </option>
        ))
      )}
    </select>
  </div>

  <div>
    <label className="mb-2 block text-sm font-medium text-slate-700">
      Indigene Filter
    </label>

    <select
      value={indigeneOnly ? "indigene" : "all"}
      onChange={(event) =>
        handleIndigeneChange(event.target.value === "indigene")
      }
      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
    >
      <option value="all">All</option>
      <option value="indigene">Indigenes only</option>
    </select>
  </div>
</div>

        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="m-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="m-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {successMessage}
        </div>
      )}

      {loading ? (
        <div className="px-5 py-12 text-center text-sm text-slate-500">
          {activeSection === "employed"
            ? "Loading employed people..."
            : "Loading unemployed people..."}
        </div>
      ) : people.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <Users size={32} className="mx-auto text-slate-300" />

          <p className="mt-3 text-sm font-semibold text-slate-700">
            {activeSection === "employed"
              ? "No employed people found"
              : "No unemployed people found"}
          </p>

          <p className="mt-1 text-sm text-slate-500">
            Try changing your search or refresh the list.
          </p>
        </div>
      ) : (
        <JobOfficePeopleTable
          people={people}
          updatingUserId={updatingUserId}
          handleEmploymentStatusChange={handleEmploymentStatusChange}
        />
      )}

      {!loading && total > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-4">
          <p className="text-sm text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPage((current) => current - 1)}
              disabled={page <= 1 || loading}
              className="min-h-9 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              onClick={() => setPage((current) => current + 1)}
              disabled={page >= totalPages || loading}
              className="min-h-9 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
