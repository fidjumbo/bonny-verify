import { z } from "zod";
import { Opportunity } from "../models/Opportunity.js";
import { OpportunityApplication } from "../models/OpportunityApplication.js";
import { HttpError } from "../utils/httpError.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

import crypto from "node:crypto";
import { uploadFile, deleteFile } from "../services/storageService.js";



const fieldSchema = z.object({
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/),
  label: z.string().trim().min(1).max(120),
  type: z.enum([
    "name",
    "text",
    "phone",
    "textarea",
    "number",
    "image",
    "pdf",
  ]),
  required: z.boolean().optional().default(false),
  options: z.array(z.string().max(120)).max(30).optional().default([]),
});

const createSchema = z
  .object({
    title: z.string().trim().min(3).max(180),
    description: z.string().trim().min(10).max(12000),
    category: z
      .enum(["scholarship", "grant", "fundraising", "empowerment", "other"])
      .optional()
      .default("other"),
    requirements: z
      .array(z.string().trim().max(500))
      .max(50)
      .optional()
      .default([]),
    applicationFields: z.array(fieldSchema).max(30).optional().default([]),
    attachmentsAllowed: z.boolean().optional().default(true),
    deadline: z.coerce.date().optional(),
  })
  .superRefine((v, ctx) => {
    const keys = v.applicationFields.map((f) => f.key);
    if (new Set(keys).size !== keys.length)
      ctx.addIssue({
        code: "custom",
        message: "Application field keys must be unique",
        path: ["applicationFields"],
      });
  });
export async function listOpportunities(req, res) {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    status: "published",
    deletedAt: null,
  };

  if (req.query.category) filter.category = req.query.category;

  if (req.query.q) {
    filter.$text = { $search: String(req.query.q).slice(0, 100) };
  }

  const [data, total] = await Promise.all([
    Opportunity.find(filter)
      .select("-applicationFields")
      .populate("createdBy", "firstName surname profilePictureUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Opportunity.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}
export async function createOpportunity(req, res) {
  const input = createSchema.parse(req.body);
  const opportunity = await Opportunity.create({
    ...input,
    createdBy: req.user.id,
    status: "published",
  });
  res.status(201).json({ data: opportunity });
}

export async function applyToOpportunity(req, res) {
  const opportunity = await Opportunity.findOne({
    _id: req.params.id,
    status: "published",
    deletedAt: null,
  });

  if (!opportunity) {
    throw new HttpError(404, "Opportunity is not available");
  }

  if (opportunity.deadline && opportunity.deadline < new Date()) {
    throw new HttpError(400, "The deadline has passed");
  }

  let answers = req.body.answers || {};

  if (typeof answers === "string") {
    try {
      answers = JSON.parse(answers);
    } catch {
      throw new HttpError(400, "Invalid application answers");
    }
  }

  if (
    !answers ||
    typeof answers !== "object" ||
    Array.isArray(answers)
  ) {
    throw new HttpError(400, "Invalid application answers");
  }

  const fields = opportunity.applicationFields;
  const allowed = new Map(fields.map((field) => [field.key, field]));
  const files = req.files || [];
  const uploadedFiles = [];
  const fileAnswers = {};

  for (const file of files) {
    const field = allowed.get(file.fieldname);

    if (!field || !["image", "pdf"].includes(field.type)) {
      throw new HttpError(400, "Unexpected file field");
    }

    if (
      field.type === "image" &&
      !["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)
    ) {
      throw new HttpError(400, `${field.label} must be an image`);
    }

    if (
      field.type === "pdf" &&
      file.mimetype !== "application/pdf"
    ) {
      throw new HttpError(400, `${field.label} must be a PDF`);
    }

    if (fileAnswers[field.key]) {
      throw new HttpError(400, `Only one file is allowed for ${field.label}`);
    }

    const bucket =
      field.type === "image"
        ? "opportunity-media"
        : "employment-documents";

    const extension =
      file.mimetype === "application/pdf"
        ? "pdf"
        : file.mimetype.split("/")[1];

    const filePath =
      `${req.user.id}/opportunities/${opportunity.id}/` +
      `${crypto.randomUUID()}.${extension}`;

    const uploaded = await uploadFile({
      bucket,
      filePath,
      file,
    });

    uploadedFiles.push({ bucket, filePath: uploaded.path });

    fileAnswers[field.key] = {
      type: field.type,
      bucket,
      path: uploaded.path,
      url: uploaded.url || null,
      originalName: file.originalname,
      mimeType: file.mimetype,
    };
  }

  const submittedAnswers = { ...answers };

  for (const key of Object.keys(submittedAnswers)) {
    const field = allowed.get(key);

    if (!field || ["image", "pdf"].includes(field.type)) {
      throw new HttpError(400, `Unexpected application field: ${key}`);
    }
  }

  for (const field of fields) {
    const value = submittedAnswers[field.key];

    if (["image", "pdf"].includes(field.type)) {
      if (field.required && !fileAnswers[field.key]) {
        throw new HttpError(400, `Missing required field: ${field.label}`);
      }

      continue;
    }

    if (
      field.required &&
      (value === undefined || value === null || value === "")
    ) {
      throw new HttpError(400, `Missing required field: ${field.label}`);
    }

    if (value === undefined || value === null || value === "") {
      continue;
    }

    if (
      ["name", "text", "phone", "textarea"].includes(field.type) &&
      typeof value !== "string"
    ) {
      throw new HttpError(400, `${field.label} must be text`);
    }

    if (
      field.type === "number" &&
      (typeof value !== "number" || !Number.isFinite(value))
    ) {
      throw new HttpError(400, `${field.label} must be a number`);
    }
  }

  try {
    const application = await OpportunityApplication.create({
      opportunity: opportunity.id,
      applicant: req.user.id,
      answers: {
        ...submittedAnswers,
        ...fileAnswers,
      },
    });

    return res.status(201).json({ data: application });
  } catch (error) {
    await Promise.all(
      uploadedFiles.map(({ bucket, filePath }) =>
        deleteFile({ bucket, filePath }).catch(() => {})
      )
    );

    if (error.code === 11000) {
      throw new HttpError(409, "You have already applied for this opportunity");
    }

    throw error;
  }
}

export async function listOpportunityApplications(req, res) {
  const opportunity = await Opportunity.findById(req.params.id).select(
    "createdBy"
  );

  if (!opportunity) {
    throw new HttpError(404, "Opportunity not found");
  }

  if (
    opportunity.createdBy.toString() !== req.user.id &&
    !["admin", "superadmin"].includes(req.user.role)
  ) {
    throw new HttpError(
      403,
      "Only the creator or an administrator can view these applications"
    );
  }

  const { page, limit, skip } = getPagination(req.query);

  // Build filter before Promise.all.
  const filter = {
    opportunity: req.params.id,
  };

  if (req.query.status === "accepted") {
    filter.status = "accepted";
  } else if (req.query.status === "all") {
    filter.status = {
      $in: ["submitted", "reviewing", "accepted"],
    };
  }

  const [data, total] = await Promise.all([
    OpportunityApplication.find(filter)
      .populate(
        "applicant",
        "firstName surname email phone profilePictureUrl"
      )
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    OpportunityApplication.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function getOpportunityDetail(req, res) {
  const opportunity = await Opportunity.findOne({
    _id: req.params.id,
    status: "published",
    deletedAt: null,
  })
    .populate("createdBy", "firstName surname profilePictureUrl")
    .lean();

  if (!opportunity) {
    throw new HttpError(404, "Opportunity not found");
  }

  const isCreator =
    opportunity.createdBy?._id?.toString() === req.user.id;

  res.json({
    data: {
      opportunity,
      isCreator,
    },
  });
}

export async function listMyOpportunities(req, res) {
  const { page, limit, skip } = getPagination(req.query);

  const filter = {
    createdBy: req.user.id,
    deletedAt: null,
  };

  const [data, total] = await Promise.all([
    Opportunity.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Opportunity.countDocuments(filter),
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function updateOpportunityApplicationStatus(req, res) {
  const { status } = z.object({
    status: z.literal("accepted"),
  }).parse(req.body);

  const application = await OpportunityApplication.findById(
    req.params.applicationId
  ).populate("opportunity", "createdBy");

  if (!application) {
    throw new HttpError(404, "Application not found");
  }

  const isCreator =
    application.opportunity.createdBy.toString() === req.user.id;

  const isAdmin = ["admin", "superadmin"].includes(req.user.role);

  if (!isCreator && !isAdmin) {
    throw new HttpError(403, "You cannot manage this application");
  }

  application.status = status;
  await application.save();

  res.json({
    data: {
      message: "Applicant accepted successfully",
      application,
    },
  });
}

export async function deleteOpportunity(req, res) {
  const opportunity = await Opportunity.findById(req.params.id);

  if (!opportunity || opportunity.deletedAt) {
    throw new HttpError(404, "Opportunity not found");
  }

  // Only the original creator can delete this opportunity.
  if (opportunity.createdBy.toString() !== req.user.id) {
    throw new HttpError(
      403,
      "Only the creator can delete this opportunity"
    );
  }

  opportunity.deletedAt = new Date();

  await opportunity.save();

  res.json({
    data: {
      message: "Opportunity deleted successfully",
    },
  });
}

