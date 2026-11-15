
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";

export async function listAdminUsers(req, res) {
  if (!["admin", "superadmin"].includes(req.user?.role)) {
    throw new HttpError(403, "Admin access required.");
  }

  const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
  const limit = Math.min(
    100,
    Math.max(1, Number.parseInt(req.query.limit, 10) || 20)
  );

  const search = String(req.query.search || "").trim();
  const indigeneStatus = String(req.query.indigeneStatus || "all");

  const filter = { deletedAt: null };

  if (["indigene", "non_indigene"].includes(indigeneStatus)) {
    filter.indigeneStatus = indigeneStatus;
  }

  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    filter.$or = [
      { firstName: { $regex: escapedSearch, $options: "i" } },
      { middleName: { $regex: escapedSearch, $options: "i" } },
      { surname: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
      { phone: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .select(
        "firstName middleName surname email phone profilePictureUrl indigeneStatus compound employmentStatus role status createdAt"
      )
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    User.countDocuments(filter),
  ]);

  res.json({
    data: {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    },
  });
}


export async function getChairmanAccount(req, res) {
  const chairman = await User.findOne({
    role: "job_manager",
    jobOfficePosition: "chairman",
    deletedAt: null,
  }).select("firstName surname email status jobOfficePosition");

  if (!chairman) {
    throw new HttpError(404, "Job Office Chairman account not found.");
  }

  res.json({ data: chairman });
}

export async function updateChairmanAccount(req, res) {
  const { email, newPassword } = req.body;

  if (
    email === undefined &&
    newPassword === undefined
  ) {
    throw new HttpError(400, "Provide an email or new password.");
  }

  const chairman = await User.findOne({
    role: "job_manager",
    jobOfficePosition: "chairman",
    deletedAt: null,
  });

  if (!chairman) {
    throw new HttpError(404, "Job Office Chairman account not found.");
  }

  if (email !== undefined) {
    if (typeof email !== "string" || !email.trim()) {
      throw new HttpError(400, "A valid email address is required.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      throw new HttpError(400, "Enter a valid email address.");
    }

    const existingUser = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: chairman._id },
      deletedAt: null,
    });

    if (existingUser) {
      throw new HttpError(409, "This email address is already in use.");
    }

    chairman.email = normalizedEmail;
  }

  if (newPassword !== undefined) {
    if (
      typeof newPassword !== "string" ||
      newPassword.length < 10 ||
      newPassword.length > 128
    ) {
      throw new HttpError(
        400,
        "The new password must be between 10 and 128 characters."
      );
    }

    chairman.passwordHash = await User.hashPassword(newPassword);

    // Invalidate the Chairman's existing refresh session.
    chairman.refreshTokenHash = undefined;
  }

  await chairman.save();

  res.json({
    data: {
      _id: chairman._id,
      firstName: chairman.firstName,
      surname: chairman.surname,
      email: chairman.email,
      status: chairman.status,
    },
    message: "Chairman account updated successfully.",
  });
}

