
import { Camera, UserRound } from "lucide-react";

export default function EditProfilePicture({
  preview,
  selectedPicture,
  busy,
  pictureMutation,
  handlePictureChange,
  handlePictureUpload,
}) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
      <h2 className="mb-5 text-lg font-semibold text-gray-900">
        Profile picture
      </h2>

      <div className="flex flex-col items-center gap-5 sm:flex-row">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-50">
          {preview ? (
            <img
              src={preview}
              alt="Profile preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <UserRound size={42} className="text-gray-400" />
          )}
        </div>

        <div className="flex flex-col items-center gap-3 sm:items-start">
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">
            <Camera size={17} />
            Choose picture

            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePictureChange}
              className="hidden"
              disabled={busy}
            />
          </label>

          <button
            type="button"
            onClick={handlePictureUpload}
            disabled={!selectedPicture || busy}
            className="min-h-11 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pictureMutation.isPending ? "Uploading..." : "Upload picture"}
          </button>

          <p className="text-xs text-gray-500">
            JPG, PNG or WebP. Maximum size: 5MB.
          </p>
        </div>
      </div>
    </section>
  );
}
