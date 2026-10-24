import mongoose from "mongoose";
const schema = new mongoose.Schema({
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  employmentRecord: { type: mongoose.Schema.Types.ObjectId, ref: "EmploymentRecord", default: null },
  company: { type: String, required: true, trim: true, maxlength: 160 },
  subject: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, maxlength: 12000 },
  evidenceUrls: [{ type: String }],
  status: { type: String, enum: ["submitted", "under_review", "action_required", "resolved", "closed"], default: "submitted", index: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  resolutionNotes: { type: String, maxlength: 5000, default: "" }
}, { timestamps: true });
schema.index({ status: 1, createdAt: -1 });
export const Complaint = mongoose.model("Complaint", schema);
