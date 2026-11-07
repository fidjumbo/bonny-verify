import { z } from "zod";
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

const createSubManagerSchema = z.object({
  firstName: z.string().trim().min(1).max(80),
  surname: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(30).optional().default(""),
  dateOfBirth: z.coerce.date(),
  password: z.string().min(12).max(128),
});

const SUB_MANAGER_FIELDS =
  "_id firstName surname email phone status jobOfficePosition createdAt";

export async function createSubManager(req, res) {
  const parsed = createSubManagerSchema.safeParse(req.body);

  if (!parsed.success) {
    throw new HttpError(400, "Invalid sub-manager details");
  }

  const { firstName, surname, email, phone, dateOfBirth, password } =
    parsed.data;

  const normalizedEmail = email.toLowerCase();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new HttpError(409, "This email is already registered");
  }

  const passwordHash = await User.hashPassword(password);

  const subManager = await User.create({
    firstName,
    surname,
    email: normalizedEmail,
    phone,
    dateOfBirth,
    employmentStatus: "employed",
    passwordHash,
    role: "job_manager",
    jobOfficePosition: "sub_manager",
    status: "active",
    emailVerifiedAt: new Date(),
    indigeneStatus: "undisclosed",
  });

  res.status(201).json({
    message: "Sub-manager account created successfully",
    data: {
      subManager: {
        _id: subManager._id,
        firstName: subManager.firstName,
        surname: subManager.surname,
        email: subManager.email,
        phone: subManager.phone,
        status: subManager.status,
        jobOfficePosition: subManager.jobOfficePosition,
        createdAt: subManager.createdAt,
      },
    },
  });
}

export async function listSubManagers(req, res) {
  const subManagers = await User.find({
    role: "job_manager",
    jobOfficePosition: "sub_manager",
    deletedAt: null,
  })
    .select(SUB_MANAGER_FIELDS)
    .sort({ createdAt: -1 })
    .lean();

  res.status(200).json({
    data: { subManagers },
  });
}

export async function deactivateSubManager(req, res) {
  const { id } = req.params;

  if (!/^[a-f\d]{24}$/i.test(id)) {
    throw new HttpError(400, "Invalid sub-manager ID");
  }

  const subManager = await User.findOneAndUpdate(
    {
      _id: id,
      role: "job_manager",
      jobOfficePosition: "sub_manager",
      status: "active",
      deletedAt: null,
    },
    {
      $set: {
        status: "suspended",
        deletedAt: new Date(),
      },
      $unset: {
        refreshTokenHash: 1,
      },
    },
    {
      new: true,
    },
  ).select(SUB_MANAGER_FIELDS);

  if (!subManager) {
    throw new HttpError(404, "Active sub-manager not found");
  }

  res.status(200).json({
    message: "Sub-manager access deactivated successfully",
    data: { subManager },
  });
}