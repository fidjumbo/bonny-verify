import JobOfficeNavigation from "../components/job-office/JobOfficeNavigation.jsx";
import JobOfficePeopleSection from "../components/job-office/JobOfficePeopleSection.jsx";
import JobOfficePlaceholder from "../components/job-office/JobOfficePlaceholder.jsx";
import CreateJobSection from "../components/job-office/CreateJobSection.jsx";
import JobOfficeApplicationsSection from "../components/job-office/JobOfficeApplicationsSection.jsx";
import JobOfficeComplaintsSection from "../components/job-office/JobOfficeComplaintsSection.jsx";

import useJobOfficeDashboard from "../hooks/useJobOfficeDashboard.js";

import { sections } from "../components/job-office/JobOfficeNavigation.jsx";

export default function JobOfficeDashboard() {
  const {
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
  } = useJobOfficeDashboard();

  return (
    <div className="mx-auto p-2 w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
      <div>
        <p className="text-sm font-semibold text-red-600">Bonny Verify</p>

        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Job Office
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-500">
          Manage employment records, job opportunities, applications, and
          complaints.
        </p>
      </div>

      <JobOfficeNavigation
        activeSection={activeSection}
        setActiveSection={setActiveSection}
      />

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {sections.find((item) => item.id === activeSection)?.label}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {activeSection === "employed"
                ? `${total} people`
                : "This section is ready for its data and actions."}
            </p>
          </div>

          {["employed", "unemployed"].includes(activeSection) && (
            <button
              type="button"
              onClick={loadPeople}
              disabled={loading}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              Refresh
            </button>
          )}
        </div>

        {["employed", "unemployed"].includes(activeSection) ? (
          <JobOfficePeopleSection
            activeSection={activeSection}
            people={people}
            loading={loading}
            error={error}
            search={search}
            page={page}
            total={total}
            totalPages={totalPages}
            updatingUserId={updatingUserId}
            successMessage={successMessage}
            loadPeople={loadPeople}
            handleSearchChange={handleSearchChange}
            setPage={setPage}
            handleEmploymentStatusChange={handleEmploymentStatusChange}
            availableJobTypes={availableJobTypes}
            lookupsQuery={lookupsQuery}
            jobType={jobType}
            handleJobTypeChange={handleJobTypeChange}
            indigeneOnly={indigeneOnly}
            handleIndigeneChange={handleIndigeneChange}
          />
        ) : activeSection === "create-job" ? (
          <CreateJobSection />
        ) : activeSection === "applications" ? (
          <JobOfficeApplicationsSection />
        ) : activeSection === "complaints" ? (
          <JobOfficeComplaintsSection />
        ) : (
          <JobOfficePlaceholder
            sectionLabel={
              sections.find((item) => item.id === activeSection)?.label
            }
          />
        )}
      </section>
    </div>
  );
}
