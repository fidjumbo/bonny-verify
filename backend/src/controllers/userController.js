import { z } from "zod";
import { User } from "../models/User.js";
import { Lookup } from "../models/Lookup.js";
import { HttpError } from "../utils/httpError.js";

const updateSchema = z.object({
  firstName: z.string().trim().min(1).max(80).optional(),
  middleName: z.string().trim().max(80).optional(),
  surname: z.string().trim().min(1).max(80).optional(),
  phone: z.string().trim().max(30).optional(),
  bio: z.string().trim().max(500).optional(),
  profilePictureUrl: z.string().url().max(2048).optional(),
  indigeneStatus: z.enum(["indigene", "non_indigene", "undisclosed"]).optional(),
  compound: z.string().trim().max(100).nullable().optional()
}).strict();
export async function updateMe(req, res) {
  const input = updateSchema.parse(req.body);
  const status = input.indigeneStatus ?? req.user.indigeneStatus;
  if (status !== "indigene" && input.compound) throw new HttpError(400, "Only indigenes can select a compound");
  if (status !== "indigene") input.compound = null;
  if (status === "indigene" && input.compound) {
    const valid = await Lookup.exists({ kind: "compound", name: input.compound, active: true });
    if (!valid) throw new HttpError(400, "Select a valid compound from the available list");
  }
  const user = await User.findByIdAndUpdate(req.user.id, { $set: input }, { new: true, runValidators: true });
  res.json({ data: { user } });
}
export async function lookups(req, res) {
  const docs = await Lookup.find({ active: true }).select("kind name").sort({ kind: 1, name: 1 }).lean();
  const grouped = { compounds: [], skills: [], departments: [] };
  for (const item of docs) {
    if (item.kind === "compound") grouped.compounds.push(item.name);
    if (item.kind === "skill") grouped.skills.push(item.name);
    if (item.kind === "department") grouped.departments.push(item.name);
  }
  res.json({ data: grouped });
}
