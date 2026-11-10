import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import {
  UserRound,
  Pencil,
  Mail,
  Phone,
  BriefcaseBusiness,
  GraduationCap,
  FileText,
  MapPin,
  Eye,
} from "lucide-react";

import { userApi, unwrapData } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Loading from "../components/Loading.jsx";
import Notice from "../components/Notice.jsx";

function getFullName(profile) {
  if (!profile) return "User";

  if (profile.firstName || profile.surname) {
    return [profile.firstName, profile.middleName, profile.surname]
      .filter(Boolean)
      .join(" ");
  }

  return profile.fullName || profile.name || "User";
}

function getEmploymentLabel(status) {
  const labels = {
    employed: "Employed",
    "self-employed": "Self-employed",
    self_employed: "Self-employed",
    unemployed: "Unemployed",
    not_employed: "Unemployed",
  };

  return labels[status] || "Not specified";
}

function getIndigeneLabel(status) {
  if (status === "indigene" || status === "yes") {
    return "Bonny indigene";
  }

  if (status === "non_indigene" || status === "no") {
    return "Non-indigene";
  }

  return "Not specified";
}

function getJobTypeName(jobType) {
  if (typeof jobType === "string") return jobType;

  return jobType?.name || "";
}

function ProfileSection({ icon: Icon, title, children }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <Icon size={20} />
        </span>

        <h2 className="text-lg font-semibold text-gray-900">
          {title}
        </h2>
      </div>

      {children}
    </section>
  );
}

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      {Icon && (
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gray-50 text-gray-500">
          <Icon size={17} />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <p className="text-sm text-gray-500">{label}</p>

        <p className="mt-1 break-words text-sm font-medium leading-6 text-gray-900">
          {value || "Not provided"}
        </p>
      </div>
    </div>
  );
}

function CvViewer({ cvUrl }) {
  if (!cvUrl) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-4 py-8 text-center">
        <FileText
          size={32}
          className="mx-auto text-gray-400"
        />

        <p className="mt-3 font-medium text-gray-800">
          No CV uploaded yet
        </p>

        <p className="mt-1 text-sm text-gray-500">
          Your CV will appear here when you upload it.
        </p>
      </div>
    );
  }

  const cleanUrl = cvUrl.split("?")[0].toLowerCase();

  const isImage = /\.(png|jpe?g|webp|gif)$/i.test(cleanUrl);
  const isPdf = /\.pdf$/i.test(cleanUrl);

  if (isImage) {
    return (
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50 p-2">
        <img
          src={cvUrl}
          alt="Curriculum vitae"
          className="mx-auto max-h-[800px] w-full rounded-lg object-contain"
        />
      </div>
    );
  }

  if (isPdf) {
    return (
      <div className="overflow-hidden rounded-xl border border-gray-200">
        <iframe
          src={cvUrl}
          title="Curriculum vitae preview"
          className="h-[500px] w-full sm:h-[700px]"
        />

        <div className="flex justify-end border-t border-gray-200 bg-gray-50 p-3">
          <a
            href={cvUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            <Eye size={16} />
            Open in new tab
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <FileText size={22} />
        </span>

        <div>
          <p className="font-medium text-gray-900">
            Curriculum vitae
          </p>

          <p className="mt-1 text-sm text-gray-500">
            Inline preview is unavailable for this file type.
          </p>
        </div>
      </div>

      <a
        href={cvUrl}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
      >
        <Eye size={16} />
        Open document
      </a>
    </div>
  );
}

export default function ProfilePage() {
  const { id } = useParams();
  const { user } = useAuth();

  const query = useQuery({
  queryKey: ["profile", id || "me"],
  queryFn: () => (id ? userApi.profileById(id) : userApi.profile()),
});

  const response = unwrapData(query.data);
  const profile = response?.user || response || user;

  if (query.isLoading && !user) {
    return <Loading label="Loading your profile..." />;
  }

  if (query.isError && !user) {
    return (
      <Notice type="error">
        Unable to load your profile. Please try again.
      </Notice>
    );
  }

  if (!profile) {
    return (
      <Notice type="error">
        Your profile information is unavailable.
      </Notice>
    );
  }

  const fullName = getFullName(profile);

  const jobTypes = (profile.jobTypes || [])
    .map(getJobTypeName)
    .filter(Boolean);

  const qualifications =
  profile.employmentProfile?.qualifications || [];

  const cvUrl =
    profile.employmentProfile?.cvUrl ||
    profile.cvUrl ||
    "";

  const profilePicture =
    profile.profilePictureUrl ||
    profile.profilePicture ||
    profile.avatar ||
    "";

  const employmentStatus =
    profile.employmentStatus ||
    profile.employmentProfile?.employmentStatus;

  const compound =
    typeof profile.compound === "object"
      ? profile.compound?.name
      : profile.compound;

  return (
    <div className="mx-auto w-full p-1 max-w-6xl space-y-6 pb-8">
      <PageHeader
        eyebrow="YOUR ACCOUNT"
        title="My profile"
        description="Your personal information, employment details, qualifications, and CV."
      />

      {/* Profile overview */}
      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-50">
            {profilePicture ? (
              <img
                src={profilePicture}
                alt={fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              <UserRound
                size={42}
                className="text-gray-400"
              />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="break-words text-2xl font-bold tracking-tight text-gray-900">
              {fullName}
            </h2>

            <p className="mt-1 break-all text-sm text-gray-500">
              {profile.email || "Email not provided"}
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 sm:text-sm">
                {getEmploymentLabel(employmentStatus)}
              </span>

              <span className="rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 sm:text-sm">
                {getIndigeneLabel(profile.indigeneStatus)}
              </span>
            </div>
          </div>

          <Link
            to="/profile/edit"
            className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 sm:w-auto"
          >
            <Pencil size={17} />
            Edit profile
          </Link>
        </div>
      </section>

      {/* Personal information */}
      <ProfileSection
        icon={UserRound}
        title="Personal information"
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Detail
            label="Full name"
            value={fullName}
            icon={UserRound}
          />

          <Detail
            label="Email address"
            value={profile.email}
            icon={Mail}
          />

          <Detail
            label="Phone number"
            value={profile.phone}
            icon={Phone}
          />

          <Detail
            label="Family / compound"
            value={compound}
            icon={MapPin}
          />
        </div>

        {profile.bio && (
          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="text-sm font-medium text-gray-500">
              About me
            </p>

            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-gray-700">
              {profile.bio}
            </p>
          </div>
        )}
      </ProfileSection>

      {/* Employment and preferred job types */}
      <ProfileSection
        icon={BriefcaseBusiness}
        title="Employment and preferred job types"
      >
        <div className="space-y-6">
          <Detail
            label="Employment status"
            value={getEmploymentLabel(employmentStatus)}
            icon={BriefcaseBusiness}
          />

          <div className="border-t border-gray-100 pt-5">
            <p className="mb-3 text-sm font-medium text-gray-500">
              Preferred job types
            </p>

            {jobTypes.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {jobTypes.map((jobType, index) => (
                  <span
                    key={`${jobType}-${index}`}
                    className="rounded-full border border-red-100 bg-red-50 px-3 py-2 text-sm font-medium text-red-700"
                  >
                    {jobType}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm leading-6 text-gray-500">
                No preferred job types selected yet.
              </p>
            )}
          </div>
        </div>
      </ProfileSection>
      
{/* Certifications / Qualifications */}
<ProfileSection
  icon={GraduationCap}
  title="Certifications / Qualifications"
>
  {qualifications.length > 0 ? (
    <div className="divide-y divide-gray-100">
      {qualifications.map((qualification, index) => (
        <div
          key={qualification._id || index}
          className="flex items-start gap-3 py-4 first:pt-0 last:pb-0"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <GraduationCap size={20} />
          </span>

          <div className="min-w-0 flex-1">
            <p className="break-words font-semibold text-gray-900">
              {qualification.fieldOfStudy || "Qualification"}
            </p>

            {qualification.institution && (
              <p className="mt-1 break-words text-sm text-gray-500">
                {qualification.institution}
              </p>
            )}

            {qualification.year && (
              <p className="mt-1 text-sm text-gray-500">
                {qualification.year}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  ) : (
    <p className="text-sm leading-6 text-gray-500">
      No qualifications or certifications have been added yet.
    </p>
  )}
</ProfileSection>


      {/* CV viewer */}
      <ProfileSection
        icon={FileText}
        title="Curriculum vitae (CV)"
      >
        <CvViewer cvUrl={cvUrl} />
      </ProfileSection>
    </div>
  );
}
