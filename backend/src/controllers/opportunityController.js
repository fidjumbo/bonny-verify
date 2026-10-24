import { z } from "zod";
import { Opportunity } from "../models/Opportunity.js";
import { OpportunityApplication } from "../models/OpportunityApplication.js";
import { HttpError } from "../utils/httpError.js";
import { getPagination, paginatedResponse } from "../utils/pagination.js";

const fieldSchema = z.object({
  key: z.string().regex(/^[a-zA-Z][a-zA-Z0-9_]{0,49}$/),
  label: z.string().trim().min(1).max(120),
  type: z.enum(["text", "textarea", "number", "date", "select", "boolean"]),
  required: z.boolean().optional().default(false),
  options: z.array(z.string().max(120)).max(30).optional().default([])
});
const createSchema = z.object({
  title: z.string().trim().min(3).max(180),
  description: z.string().trim().min(10).max(12000),
  category: z.enum(["scholarship", "grant", "fundraising", "empowerment", "other"]).optional().default("other"),
  requirements: z.array(z.string().trim().max(500)).max(50).optional().default([]),
  applicationFields: z.array(fieldSchema).max(30).optional().default([]),
  attachmentsAllowed: z.boolean().optional().default(true),
  deadline: z.coerce.date().optional()
}).superRefine((v, ctx) => {
  const keys = v.applicationFields.map((f) => f.key);
  if (new Set(keys).size !== keys.length) ctx.addIssue({ code: "custom", message: "Application field keys must be unique", path: ["applicationFields"] });
});
export async function listOpportunities(req, res) {
  const { page, limit, skip } = getPagination(req.query);
  const filter = { status: "published" };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.q) filter.$text = { $search: String(req.query.q).slice(0, 100) };
  const [data, total] = await Promise.all([
    Opportunity.find(filter).select("-applicationFields").populate("createdBy", "firstName surname profilePictureUrl").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Opportunity.countDocuments(filter)
  ]);
  res.json(paginatedResponse({ page, limit, total, data }));
}
export async function createOpportunity(req, res) {
  const input = createSchema.parse(req.body);
  const opportunity = await Opportunity.create({ ...input, createdBy: req.user.id, status: "published" });
  res.status(201).json({ data: opportunity });
}
export async function applyToOpportunity(req, res) {
  const input = z.object({
    answers: z.record(z.string(), z.unknown()).optional().default({}),
    attachmentUrls: z.array(z.string().url().max(2048)).max(10).optional().default([])
  }).parse(req.body);
  const opportunity = await Opportunity.findOne({ _id: req.params.id, status: "published" });
  if (!opportunity) throw new HttpError(404, "Opportunity is not available");
  if (opportunity.deadline && opportunity.deadline < new Date()) throw new HttpError(400, "The deadline has passed");
  if (!opportunity.attachmentsAllowed && input.attachmentUrls.length) throw new HttpError(400, "Attachments are not allowed for this opportunity");
  const allowed = new Set(opportunity.applicationFields.map((f) => f.key));
  for (const key of Object.keys(input.answers)) if (!allowed.has(key)) throw new HttpError(400, `Unexpected application field: ${key}`);
  for (const field of opportunity.applicationFields) {
    const value = input.answers[field.key];
    if (field.required && (value === undefined || value === null || value === "")) throw new HttpError(400, `Missing required field: ${field.label}`);
    if (value !== undefined && field.type === "select" && !field.options.includes(String(value))) throw new HttpError(400, `Invalid selection for ${field.label}`);
    if (value !== undefined && field.type === "number" && (typeof value !== "number" || !Number.isFinite(value))) throw new HttpError(400, `${field.label} must be a number`);
    if (value !== undefined && field.type === "boolean" && typeof value !== "boolean") throw new HttpError(400, `${field.label} must be true or false`);
  }
  const application = await OpportunityApplication.create({ opportunity: opportunity.id, applicant: req.user.id, ...input });
  res.status(201).json({ data: application });
}
export async function listOpportunityApplications(req, res) {
  const opportunity = await Opportunity.findById(req.params.id).select("createdBy");
  if (!opportunity) throw new HttpError(404, "Opportunity not found");
  if (opportunity.createdBy.toString() !== req.user.id && !["admin", "superadmin"].includes(req.user.role)) throw new HttpError(403, "Only the creator or an administrator can view these applications");
  const { page, limit, skip } = getPagination(req.query);
  const [data, total] = await Promise.all([
    OpportunityApplication.find({ opportunity: req.params.id }).populate("applicant", "firstName surname email phone profilePictureUrl").sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    OpportunityApplication.countDocuments({ opportunity: req.params.id })
  ]);
  res.json(paginatedResponse({ page, limit, total, data }));
}
