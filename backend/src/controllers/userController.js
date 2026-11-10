import { z } from "zod";
import { User } from "../models/User.js";
import { Lookup } from "../models/Lookup.js";
import { HttpError } from "../utils/httpError.js";
import crypto from "node:crypto";
import { uploadFile, deleteFile } from "../services/storageService.js";

const updateSchema = z.object({
  firstName: z.string().trim().min(1).max(80).optional(),
  middleName: z.string().trim().max(80).optional(),
  surname: z.string().trim().min(1).max(80).optional(),

  phone: z.string().trim().max(30).optional(),
  bio: z.string().trim().max(500).optional(),

  profilePictureUrl: z.string().url().max(2048).or(z.literal("")).optional(),

  indigeneStatus: z.enum([
    "indigene",
    "non_indigene",
    "undisclosed"
  ]).optional(),

  compound: z.string().trim().max(100).nullable().optional(),

  employmentStatus: z.enum([
    "employed",
    "self-employed",
    "unemployed"
  ]).optional(),

  jobTypes: z.array(
    z.string().regex(/^[a-f\d]{24}$/i)
  ).max(30).optional(),

  employmentProfile: z.object({
    cvUrl: z.string().url().max(2048).or(z.literal("")).optional(),

    experienceYears: z.number().min(0).max(80).optional(),

    qualifications: z.array(
  z.object({
    institution: z.string().trim().min(1).max(150),
    fieldOfStudy: z.string().trim().min(1).max(150),
    year: z.number().int().min(1900).max(2100).optional(),
  }).strict()
).max(30).optional(),

  }).optional()


}).strict();

export async function updateMe(req, res) {
  const input = updateSchema.parse(req.body);

  const status = input.indigeneStatus ?? req.user.indigeneStatus;

  if (status !== "indigene" && input.compound) {
    throw new HttpError(
      400,
      "Only indigenes can select a compound"
    );
  }

  if (status !== "indigene") {
    input.compound = null;
  }

  if (status === "indigene" && input.compound) {
    const valid = await Lookup.exists({
      kind: "compound",
      name: input.compound,
      active: true
    });

    if (!valid) {
      throw new HttpError(
        400,
        "Select a valid compound from the available list"
      );
    }
  }

  // Validate preferred job types.
  if (input.jobTypes !== undefined) {
    const uniqueJobTypes = [...new Set(input.jobTypes)];

    const validCount = await Lookup.countDocuments({
      _id: { $in: uniqueJobTypes },
      kind: "jobType",
      active: true
    });

    if (validCount !== uniqueJobTypes.length) {
      throw new HttpError(
        400,
        "Select valid job types from the available list"
      );
    }

    input.jobTypes = uniqueJobTypes;
  }

  // Build update fields without replacing unrelated profile data.
  const updateFields = { ...input };

  delete updateFields.employmentProfile;

  if (input.employmentProfile) {
    for (const [key, value] of Object.entries(input.employmentProfile)) {
      updateFields[`employmentProfile.${key}`] = value;
    }
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: updateFields },
    {
      new: true,
      runValidators: true
    }
  ).populate("jobTypes", "name");

  res.json({
    data: { user }
  });
}

export async function uploadMyProfilePicture(req, res) {
  if (!req.file) {
    throw new HttpError(400, "Please select a profile picture.");
  }

  const currentUser = await User.findById(req.user.id);

  if (!currentUser) {
    throw new HttpError(404, "User not found.");
  }

  const extension = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  }[req.file.mimetype];

  const filePath = `${req.user.id}/${crypto.randomUUID()}.${extension}`;

  const uploaded = await uploadFile({
    bucket: "profile-images",
    filePath,
    file: req.file,
  });

  try {
    const oldPath = currentUser.profilePicturePath;

    currentUser.profilePictureUrl = uploaded.url;
    currentUser.profilePicturePath = uploaded.path;

    await currentUser.save();

    if (oldPath) {
      await deleteFile({
        bucket: "profile-images",
        filePath: oldPath,
      }).catch(() => {});
    }
  } catch (error) {
    await deleteFile({
      bucket: "profile-images",
      filePath: uploaded.path,
    }).catch(() => {});

    throw error;
  }

  res.json({
    data: {
      profilePictureUrl: uploaded.url,
    },
  });
}

export async function lookups(req, res) {
  const docs = await Lookup.find({ active: true })
    .select("kind name")
    .sort({ kind: 1, name: 1 })
    .lean();

  const grouped = {
    compounds: [],
    jobTypes: []
  };

  for (const item of docs) {
    if (item.kind === "compound") {
      grouped.compounds.push(item.name);
    }

    if (item.kind === "jobType") {
      grouped.jobTypes.push({
        _id: item._id,
        name: item.name
      });
    }
  }

  res.json({ data: grouped });
}

export async function getMe(req, res) {
  const user = await User.findById(req.user.id)
    .populate("jobTypes", "name");

  if (!user) {
    throw new HttpError(404, "User not found.");
  }

  res.json({
    data: { user }
  });
}

export async function getUserById(req, res) {
  const user = await User.findById(req.params.id)
    .select(
      "firstName middleName surname fullName name profilePictureUrl profilePicture avatar bio indigeneStatus compound employmentStatus jobTypes"
    )
    .populate("jobTypes", "name")
    .lean();

  if (!user) {
    throw new HttpError(404, "User not found.");
  }

  res.json({
    data: { user }
  });
}

export async function uploadMyCV(req, res) {
  if (!req.file) {
    throw new HttpError(400, "Please select your CV.");
  }

  const currentUser = await User.findById(req.user.id);

  if (!currentUser) {
    throw new HttpError(404, "User not found.");
  }

  const extensions = {
    "application/pdf": "pdf",
    "application/msword": "doc",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx"
  };

  const extension = extensions[req.file.mimetype];

  const filePath = `${req.user.id}/cv/${crypto.randomUUID()}.${extension}`;

  const uploaded = await uploadFile({
    bucket: "public-cvs",
    filePath,
    file: req.file
  });

  const oldPath = currentUser.employmentProfile?.cvPath || "";

  try {
    currentUser.set("employmentProfile.cvPath", uploaded.path);
    currentUser.set("employmentProfile.cvUrl", uploaded.url);
    await currentUser.save();
  } catch (error) {
    await deleteFile({
      bucket: "public-cvs",
      filePath: uploaded.path
    }).catch(() => {});

    throw error;
  }

  if (oldPath) {
    await deleteFile({
      bucket: "public-cvs",
      filePath: oldPath
    }).catch(() => {});
  }

 res.json({
  data: {
    message: "CV uploaded successfully.",
    cvPath: uploaded.path,
    cvUrl: uploaded.url
  }
});
}
