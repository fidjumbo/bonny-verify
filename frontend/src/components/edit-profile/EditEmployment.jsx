
export default function EditEmployment({
  form,
  handleChange,
  availableJobTypes,
  lookupsQuery,
  setForm,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="mb-6 text-lg font-semibold text-gray-900">
        Employment and preferred job types
      </h2>

      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Employment status
        </label>

        <select
          name="employmentStatus"
          value={form.employmentStatus}
          onChange={handleChange}
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
        >
          <option value="employed">Employed</option>
          <option value="self-employed">Self-employed</option>
          <option value="unemployed">Unemployed</option>
        </select>
      </div>

      <div className="mt-6">
        <p className="mb-3 text-sm font-medium text-gray-700">
          Preferred job types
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
                  checked={form.jobTypes.includes(job._id)}
                  onChange={(event) => {
                    setForm((current) => ({
                      ...current,
                      jobTypes: event.target.checked
                        ? [...current.jobTypes, job._id]
                        : current.jobTypes.filter(
                            (id) => id !== job._id
                          ),
                    }));
                  }}
                  className="h-4 w-4 accent-red-600"
                />

                {job.name}
              </label>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
