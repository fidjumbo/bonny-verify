
export default function EditCV({
  profile,
  selectedCV,
  busy,
  cvMutation,
  handleCVChange,
  handleCVUpload,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="mb-2 text-lg font-semibold text-gray-900">
        Curriculum Vitae (CV)
      </h2>

      <p className="mb-5 text-sm text-gray-500">
        Upload your latest CV so employers and other Bonny Verify users
        can view your professional background.
      </p>

      {profile.employmentProfile?.cvUrl && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-green-200 bg-green-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-gray-800">
              Your current CV
            </p>
            <p className="text-xs text-green-700">
              CV uploaded successfully
            </p>
          </div>

          <a
            href={profile.employmentProfile.cvUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-green-300 bg-white px-4 py-2 text-sm font-semibold text-green-700 hover:bg-green-100"
          >
            View current CV
          </a>
        </div>
      )}

      <label className="mb-2 block text-sm font-medium text-gray-700">
        {profile.employmentProfile?.cvUrl ? "Replace CV" : "Choose your CV"}
      </label>

      <input
        type="file"
        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        onChange={handleCVChange}
        disabled={busy}
        className="block w-full rounded-xl border border-gray-300 p-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-red-50 file:px-4 file:py-2 file:font-semibold file:text-red-700 hover:file:bg-red-100"
      />

      {selectedCV && (
        <p className="mt-3 text-sm text-gray-600">
          Selected file: <strong>{selectedCV.name}</strong>
        </p>
      )}

      <button
        type="button"
        onClick={handleCVUpload}
        disabled={!selectedCV || busy}
        className="mt-4 min-h-11 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {cvMutation.isPending
          ? "Uploading CV..."
          : profile.employmentProfile?.cvUrl
            ? "Replace CV"
            : "Upload CV"}
      </button>

      <p className="mt-3 text-xs text-gray-500">
        Accepted formats: PDF, DOC and DOCX. Maximum size: 10MB.
      </p>

      <p className="mt-2 text-xs text-amber-700">
        Your uploaded CV will be publicly accessible to Bonny Verify users
        and anyone with its public link.
      </p>
    </section>
  );
}
