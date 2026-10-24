
import mongoose from "mongoose";
import { z } from "zod";
import { Complaint } from "../models/Complaint.js";
import { EmploymentRecord } from "../models/EmploymentRecord.js";
import { Notification } from "../models/Notification.js";
import { User } from "../models/User.js";
import { HttpError } from "../utils/httpError.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

const MANAGER_ROLES = ["job_manager", "admin", "superadmin"];
const COMPLAINT_STATUSES = [
  "submitted",
  "under_review",
  "action_required",
  "resolved",
  "closed"
];

const createSchema = z.object({
  company: z.string().trim().min(2).max(160),
  subject: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(12000),
  employmentRecord: z.string().regex(/^[a-f\d]{24}$/i).optional(),
  evidenceUrls: z.array(z.string().url().max(2048)).max(10).optional().default([])
}).strict();

const updateSchema = z.object({
  status: z.enum(COMPLAINT_STATUSES).optional(),
  assignedTo: z.string().regex(/^[a-f\d]{24}$/i).nullable().optional(),
  resolutionNotes: z.string().trim().max(5000).optional()
}).strict().refine(
  (data) => Object.keys(data).length > 0,
  { message: "Provide at least one field to update" }
);

function requireValidId(id, label = "ID") {
  if (!mongoose.isValidObjectId(id)) {
    throw new HttpError(400, `Invalid ${label}`);
  }
}

function requireManager(user) {
  if (!MANAGER_ROLES.includes(user.role)) {
    throw new HttpError(403, "Insufficient permissions");
  }
}

export async function createComplaint(req, res) {
  const input = createSchema.parse(req.body);

  if (input.employmentRecord) {
    const employment = await EmploymentRecord.findOne({
      _id: input.employmentRecord,
      user: req.user.id
    });

    if (!employment) {
      throw new HttpError(
        400,
        "The employment record must belong to your account"
      );
    }
  }

  const complaint = await Complaint.create({
    ...input,
    reporter: req.user.id
  });

  res.status(201).json({ data: complaint });
}

export async function listMyComplaints(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { reporter: req.user.id };

  const [data, total] = await Promise.all([
    Complaint.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Complaint.countDocuments(filter)
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function listAllComplaints(req, res) {
  requireManager(req.user);

  const { page, limit, skip } = getPagination(req.query);
  const filter = {};

  if (req.query.status) {
    if (!COMPLAINT_STATUSES.includes(String(req.query.status))) {
      throw new HttpError(400, "Invalid complaint status");
    }
    filter.status = req.query.status;
  }

  if (req.query.assignedTo) {
    requireValidId(req.query.assignedTo, "assignee ID");
    filter.assignedTo = req.query.assignedTo;
  }

  const [data, total] = await Promise.all([
    Complaint.find(filter)
      .populate("reporter", "firstName surname email phone")
      .populate("assignedTo", "firstName surname email role")
      .populate("employmentRecord", "company jobTitle startedAt endedAt status")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Complaint.countDocuments(filter)
  ]);

  res.json(paginatedResponse({ page, limit, total, data }));
}

export async function updateComplaint(req, res) {
  requireManager(req.user);
  requireValidId(req.params.complaintId, "complaint ID");

  const input = updateSchema.parse(req.body);
  const complaint = await Complaint.findById(req.params.complaintId);

  if (!complaint) {
    throw new HttpError(404, "Complaint not found");
  }

  let assignedUser = null;

  if (input.assignedTo !== undefined && input.assignedTo !== null) {
    assignedUser = await User.findOne({
      _id: input.assignedTo,
      status: "active",
      role: { $in: MANAGER_ROLES },
      deletedAt: null
    }).select("_id firstName surname role");

    if (!assignedUser) {
      throw new HttpError(
        400,
        "The assignee must be an active authorized manager"
      );
    }
  }

  const previousStatus = complaint.status;
  const previousAssignee = complaint.assignedTo?.toString() ?? null;

  if (input.status !== undefined) complaint.status = input.status;

  if (input.assignedTo !== undefined) {
    complaint.assignedTo = input.assignedTo;
  }

  if (input.resolutionNotes !== undefined) {
    complaint.resolutionNotes = input.resolutionNotes;
  }

  await complaint.save();

  const statusChanged = previousStatus !== complaint.status;
  const assigneeChanged =
    previousAssignee !== (complaint.assignedTo?.toString() ?? null);

  if (statusChanged) {
    await Notification.create({
      recipient: complaint.reporter,
      type: "complaint_status",
      title: "Workplace complaint update",
      message: `Your complaint "${complaint.subject}" is now ${complaint.status.replaceAll("_", " ")}.`,
      resourceType: "complaint",
      resourceId: complaint._id
    });
  }

  if (assigneeChanged && assignedUser) {
    await Notification.create({
      recipient: assignedUser._id,
      type: "complaint_assigned",
      title: "Workplace complaint assigned",
      message: `Complaint "${complaint.subject}" has been assigned to you.`,
      resourceType: "complaint",
      resourceId: complaint._id
    });
  }

  const updated = await Complaint.findById(complaint._id)
    .populate("reporter", "firstName surname email phone")
    .populate("assignedTo", "firstName surname email role")
    .lean();

  res.json({
    data: updated,
    message: "Complaint updated successfully"
  });
}
