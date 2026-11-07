
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import {
  userApi,
  unwrapData,
  getErrorMessage,
} from "../api.js";

import { useAuth } from "../context/AuthContext.jsx";

export default function useEditProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();

  const [form, setForm] = useState({
    firstName: "",
    middleName: "",
    surname: "",
    phone: "",
    bio: "",
    employmentStatus: "unemployed",
    jobTypes: [],
  });

  const [selectedPicture, setSelectedPicture] = useState(null);
  const [selectedCV, setSelectedCV] = useState(null);
  const [preview, setPreview] = useState("");
  const [message, setMessage] = useState("");

  const [qualifications, setQualifications] = useState([]);

  const query = useQuery({
    queryKey: ["profile"],
    queryFn: () => userApi.profile(),
  });

  const lookupsQuery = useQuery({
    queryKey: ["user-lookups"],
    queryFn: () => userApi.lookups(),
  });

  const lookupResponse = unwrapData(lookupsQuery.data);
  const availableJobTypes = lookupResponse?.jobTypes || [];

  const response = unwrapData(query.data);
  const profile = response?.user || response;

  useEffect(() => {
    if (!profile) return;

    setForm({
      firstName: profile.firstName || "",
      middleName: profile.middleName || "",
      surname: profile.surname || "",
      phone: profile.phone || "",
      bio: profile.bio || "",
      employmentStatus: profile.employmentStatus || "unemployed",
      jobTypes: (profile.jobTypes || []).map((item) =>
        typeof item === "string" ? item : item._id
      ),
    });

    setPreview(profile.profilePictureUrl || "");

    const existingCertificates =
  profile.employmentProfile?.certificates ||
  profile.certifications ||
  [];

const existingEducation =
  profile.employmentProfile?.education || [];

const existingQualifications =
  profile.employmentProfile?.qualifications || [];

const mappedCertificates = existingCertificates.map((certificate) => ({
  institution: certificate.issuedBy || "",
  fieldOfStudy: certificate.name || "",
  year: certificate.year ?? "",
}));

const mappedEducation = existingEducation.map((item) => ({
  institution: "",
  fieldOfStudy: item.fieldOfStudy || item.qualification || "",
  year: "",
}));

setQualifications(
  existingQualifications.length > 0
    ? existingQualifications.map((item) => ({
        _id: item._id,
        institution: item.institution || "",
        fieldOfStudy: item.fieldOfStudy || "",
        year: item.year ?? "",
      }))
    : [...mappedCertificates, ...mappedEducation]
);

  }, [profile]);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const updateMutation = useMutation({
    mutationFn: (payload) => userApi.updateProfile(payload),

    onSuccess: (response) => {
      // Update the profile cache immediately.
      queryClient.setQueryData(["profile"], response);

      // Refresh authentication data in the background.
      refreshUser().catch(console.error);

      // Return to the profile page.
      navigate("/profile", { replace: true });
    },

    onError: (error) => {
      setMessage(
        getErrorMessage(error, "Unable to update profile.")
      );
    },
  });

  const pictureMutation = useMutation({
    mutationFn: (file) => userApi.uploadProfilePicture(file),

    onSuccess: (response) => {
      const result = unwrapData(response);

      // Update the profile immediately.
      queryClient.setQueryData(["profile"], (oldData) => {
        if (!oldData) return oldData;

        if (oldData.user) {
          return {
            ...oldData,
            user: {
              ...oldData.user,
              profilePictureUrl: result.profilePictureUrl,
            },
          };
        }

        return {
          ...oldData,
          profilePictureUrl: result.profilePictureUrl,
        };
      });

      setSelectedPicture(null);
      setMessage("Profile picture uploaded successfully.");

      // Refresh authentication data in the background.
      refreshUser().catch(console.error);
    },

    onError: (error) => {
      setMessage(
        getErrorMessage(error, "Unable to upload profile picture.")
      );
    },
  });

  const cvMutation = useMutation({
    mutationFn: (file) => userApi.uploadCV(file),

    onSuccess: (response) => {
      const result = unwrapData(response);

      queryClient.setQueryData(["profile"], (oldData) => {
        if (!oldData) return oldData;

        if (oldData.user) {
          return {
            ...oldData,
            user: {
              ...oldData.user,
              employmentProfile: {
                ...oldData.user.employmentProfile,
                cvUrl: result.cvUrl,
                cvPath: result.cvPath,
              },
            },
          };
        }

        return {
          ...oldData,
          employmentProfile: {
            ...oldData.employmentProfile,
            cvUrl: result.cvUrl,
            cvPath: result.cvPath,
          },
        };
      });

      setSelectedCV(null);
      setMessage("CV uploaded successfully.");

      queryClient.invalidateQueries({ queryKey: ["profile"] });
    },

    onError: (error) => {
      setMessage(
        getErrorMessage(error, "Unable to upload your CV.")
      );
    },
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function handlePictureChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setMessage("Please select a JPG, PNG or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Your profile picture must not exceed 5MB.");
      event.target.value = "";
      return;
    }

    setMessage("");
    setSelectedPicture(file);
    setPreview(URL.createObjectURL(file));
  }

  function handlePictureUpload() {
    if (!selectedPicture) {
      setMessage("Please select a profile picture first.");
      return;
    }

    setMessage("");
    pictureMutation.mutate(selectedPicture);
  }

  function handleCVChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!allowedTypes.includes(file.type)) {
      setMessage("Please select a PDF, DOC or DOCX file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setMessage("Your CV must not exceed 10MB.");
      event.target.value = "";
      return;
    }

    setMessage("");
    setSelectedCV(file);
  }

  function handleCVUpload() {
    if (!selectedCV) {
      setMessage("Please select your CV first.");
      return;
    }

    setMessage("");
    cvMutation.mutate(selectedCV);
  }

  function handleQualificationChange(index, field, value) {
  setQualifications((current) =>
    current.map((item, itemIndex) =>
      itemIndex === index
        ? { ...item, [field]: value }
        : item
    )
  );
}

function handleAddQualification() {
  setQualifications((current) => {
    if (current.length >= 30) return current;

    return [
      ...current,
      {
        institution: "",
        fieldOfStudy: "",
        year: "",
      },
    ];
  });
}

function handleRemoveQualification(index) {
  setQualifications((current) =>
    current.filter((_, itemIndex) => itemIndex !== index)
  );
}

  function handleSubmit(event) {
  event.preventDefault();
  setMessage("");

  const cleanQualifications = qualifications.map((item) => ({
    institution: item.institution.trim(),
    fieldOfStudy: item.fieldOfStudy.trim(),
    year:
      item.year === "" || item.year == null
        ? undefined
        : Number(item.year),
  }));

  const hasIncompleteQualification = cleanQualifications.some(
    (item) => !item.institution || !item.fieldOfStudy
  );

  if (hasIncompleteQualification) {
    setMessage(
      "Please enter the institution and field of study for every qualification."
    );
    return;
  }

  updateMutation.mutate({
    ...form,
    employmentProfile: {
      qualifications: cleanQualifications,
    },
  });
}

  const busy =
    updateMutation.isPending ||
    pictureMutation.isPending ||
    cvMutation.isPending;

  return {
    navigate,
    form,
    setForm,
    selectedPicture,
    selectedCV,
    preview,
    message,
    setMessage,
    query,
    lookupsQuery,
    availableJobTypes,
    profile,
    updateMutation,
    pictureMutation,
    cvMutation,
    busy,
    handleChange,
    handlePictureChange,
    handlePictureUpload,
    handleCVChange,
    handleCVUpload,
    handleSubmit,
    qualifications,
    handleQualificationChange,
    handleAddQualification,
    handleRemoveQualification,
  };
}
